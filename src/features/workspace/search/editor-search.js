// Code Search controller and syntax-layer match highlighting extracted from script.js.
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const document = config.document || global.document;
        const NodeFilter = config.NodeFilter || global.NodeFilter;
        const LANGS = Array.isArray(config.languages) ? config.languages : [];
        const editors = config.editors || {};
        const getActiveTab = typeof config.getActiveTab === 'function' ? config.getActiveTab : function () { return ''; };
        const setTimeout = config.setTimeout || global.setTimeout.bind(global);
        const clearTimeout = config.clearTimeout || global.clearTimeout.bind(global);

        if (!document) throw new TypeError('EditorSearch requires a document.');

//  Search
        // ==========================================
        const searchInput    = document.getElementById('searchInput');
        const searchCount    = document.getElementById('searchCount');
        const searchResults  = document.getElementById('searchResults');
        const searchPrevBtn  = document.getElementById('searchPrev');
        const searchNextBtn  = document.getElementById('searchNext');
        const searchClearBtn = document.getElementById('searchClear');

        let searchMatches = [];
        let searchIndex = -1;
        let searchTimer = null;

        function performSearch(query) {
            searchMatches = [];
            searchIndex = -1;
            const ed = LANGS.includes(getActiveTab()) ? editors[getActiveTab()] : null;
            if (!ed || !query) { renderSearchResults(); return; }

            const text  = ed.ta.value;
            const lower = text.toLowerCase();
            const q     = query.toLowerCase();
            const qLen  = query.length;
            const lineStarts = [0];
            for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) lineStarts.push(i + 1);
            let pos = 0;
            while (true) {
                const idx = lower.indexOf(q, pos);
                if (idx === -1) break;
                let lo = 0, hi = lineStarts.length - 1;
                while (lo < hi) {
                    const mid = (lo + hi + 1) >> 1;
                    if (lineStarts[mid] <= idx) lo = mid; else hi = mid - 1;
                }
                searchMatches.push({ start: idx, end: idx + qLen, line: lo + 1 });
                pos = idx + Math.max(1, qLen);
            }
            renderSearchResults();
        }
        function scheduleSearch() {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(function() {
                performSearch(searchInput.value);
                // Re-render the syntax layer so every match is highlighted as the query changes.
                if (editors[getActiveTab()]) editors[getActiveTab()].refresh();
            }, 120);
        }
        function renderSearchResults() {
            const n = searchMatches.length;
            searchCount.textContent = n;
            searchCount.classList.toggle('zero', n === 0);
            if (!searchInput.value || n === 0) {
                searchResults.hidden = true;
                searchResults.innerHTML = '';
                return;
            }
            const lineMap = new Map();
            searchMatches.forEach(function(m, i) { if (!lineMap.has(m.line)) lineMap.set(m.line, i); });
            const parts = [];
            let first = true;
            lineMap.forEach(function(idx, line) {
                if (!first) parts.push('<span class="search-sep">-</span>');
                first = false;
                parts.push('<button type="button" class="search-line" data-idx="' + idx + '">' + line + '</button>');
            });
            searchResults.innerHTML = parts.join('');
            searchResults.hidden = false;
        }
        function jumpToMatch(idx) {
            const m = searchMatches[idx];
            if (!m) return;
            const ed = editors[getActiveTab()];
            if (!ed) return;
            const ta = ed.ta;
            // Keep keyboard focus in the search field so Enter never edits the selected code.
            ta.setSelectionRange(m.start, m.end);
            ed.scrollToPosition(m.start, 3);
            searchIndex = idx;
            searchResults.querySelectorAll('.search-line').forEach(function(b) {
                b.classList.toggle('active', +b.dataset.idx === idx);
            });
            const activeBtn = searchResults.querySelector('.search-line.active');
            if (activeBtn && activeBtn.scrollIntoView) activeBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
        function nextMatch() { if (!searchMatches.length) return; jumpToMatch(searchIndex < 0 ? 0 : (searchIndex + 1) % searchMatches.length); }
        function prevMatch() { if (!searchMatches.length) return; jumpToMatch(searchIndex < 0 ? searchMatches.length - 1 : (searchIndex - 1 + searchMatches.length) % searchMatches.length); }
        function clearSearch() {
            searchInput.value = '';
            searchMatches = []; searchIndex = -1;
            renderSearchResults();
            if (editors[getActiveTab()]) editors[getActiveTab()].ta.focus();
        }
        searchInput.addEventListener('input', scheduleSearch);
        searchInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') { e.preventDefault(); if (e.shiftKey) prevMatch(); else nextMatch(); }
            else if (e.key === 'Escape') { e.preventDefault(); clearSearch(); }
        });
        searchPrevBtn.addEventListener('click', prevMatch);
        searchNextBtn.addEventListener('click', nextMatch);
        searchClearBtn.addEventListener('click', clearSearch);
        searchResults.addEventListener('click', function(e) {
            const btn = e.target.closest('.search-line');
            if (!btn) return;
            jumpToMatch(+btn.dataset.idx);
        });

        // ==========================================
        

        function applySearchHighlights(code, query) {
            const term = String(query || '');
            if (term.length < 2) return;
            const lowerTerm = term.toLocaleLowerCase();
            const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
            const nodes = [];
            while (walker.nextNode()) nodes.push(walker.currentNode);
            nodes.forEach(function(node) {
                const value = node.nodeValue || '';
                const lowerValue = value.toLocaleLowerCase();
                let from = 0;
                let index = lowerValue.indexOf(lowerTerm, from);
                if (index < 0) return;
                const fragment = document.createDocumentFragment();
                while (index >= 0) {
                    if (index > from) fragment.appendChild(document.createTextNode(value.slice(from, index)));
                    const mark = document.createElement('mark');
                    mark.className = 'search-match-highlight';
                    mark.textContent = value.slice(index, index + term.length);
                    fragment.appendChild(mark);
                    from = index + term.length;
                    index = lowerValue.indexOf(lowerTerm, from);
                }
                if (from < value.length) fragment.appendChild(document.createTextNode(value.slice(from)));
                node.parentNode.replaceChild(fragment, node);
            });
        }

        return {
            applyHighlights: applySearchHighlights,
            getQuery: function () { return searchInput.value; },
            scheduleSearch: scheduleSearch,
            resetSearch: function () {
                searchMatches = [];
                searchIndex = -1;
                renderSearchResults();
            },
            focusInput: function (select) {
                searchInput.focus();
                if (select) searchInput.select();
            }
        };
    }

    global.EditorSearch = Object.freeze({ create: create });
})(window);
