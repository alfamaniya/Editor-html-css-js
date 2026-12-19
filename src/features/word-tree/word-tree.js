(function () {
    'use strict';

    const $ = function (id) { return document.getElementById(id); };
    const treeModal = $('wordTreeModal');
    const detailModal = $('wordDetailModal');
    const openButton = $('btnWordTree');
    const treeContent = $('wordTreeContent');
    const searchInput = $('wordTreeSearch');
    const languageFilter = $('wordTreeLanguage');
    const stats = $('wordTreeStats');
    const detailTitle = $('wordDetailTitle');
    const detailCategory = $('wordDetailCategory');
    const detailDescription = $('wordDetailDescription');
    const detailCode = $('wordDetailCode');
    const detailCopyStatus = $('wordDetailCopyStatus');
    if (!treeModal || !detailModal || !openButton || !treeContent) return;

    let model = [];
    let expandAll = false;
    let lastWordButton = null;
    let returnFocusTo = null;

    const wordTreeModel = window.EditorWordTreeModel.create({ data: window.EDITOR_INTELLISENSE_DATA || {} });
    const asArray = wordTreeModel.asArray;
    const buildTree = wordTreeModel.buildTree;
    const countWords = wordTreeModel.countWords;
    const countBranches = wordTreeModel.countBranches;
    const filterTree = wordTreeModel.filterTree;
    const localizedDescription = wordTreeModel.localizedDescription;

    function renderNode(node, parent, depth, searching) {
        if (node.nodeType === 'word') {
            const button = document.createElement('button');
            button.type = 'button'; button.className = 'word-tree-leaf'; button.textContent = node.name;
            button.title = 'View details and example for ' + node.name;
            button.addEventListener('click', function () { openDetails(node, button); });
            parent.appendChild(button);
            return;
        }
        const details = document.createElement('details');
        details.className = 'word-tree-branch word-tree-depth-' + Math.min(depth, 3);
        details.open = depth === 0 || expandAll || searching;
        const summary = document.createElement('summary');
        const label = document.createElement('span');
        if (node.kind === 'code-group') label.className = 'word-tree-branch-code-label';
        label.textContent = node.name;
        const count = document.createElement('span');
        count.className = 'word-tree-branch-count'; count.textContent = countWords(node).toLocaleString();
        summary.append(label, count); details.appendChild(summary);
        const childContainer = document.createElement('div');
        childContainer.className = 'word-tree-children'; details.appendChild(childContainer);
        let rendered = false;
        function fillChildren() {
            if (rendered) return;
            rendered = true; childContainer.replaceChildren();
            const children = asArray(node.children);
            if (children.every(function (child) { return child.nodeType === 'word'; })) {
                const leafList = document.createElement('div');
                leafList.className = 'word-tree-leaf-list';
                children.forEach(function (child) { renderNode(child, leafList, depth + 1, searching); });
                childContainer.appendChild(leafList);
            } else children.forEach(function (child) { renderNode(child, childContainer, depth + 1, searching); });
        }
        if (details.open) fillChildren();
        details.addEventListener('toggle', function () { if (details.open) fillChildren(); });
        parent.appendChild(details);
    }
    function renderTree() {
        treeContent.replaceChildren();
        const query = String(searchInput.value || '').trim().toLowerCase();
        const selected = languageFilter.value || 'all';
        const visible = model.filter(function (node) { return selected === 'all' || node.languageKey === selected; })
            .map(function (node) { return filterTree(node, query); }).filter(Boolean);
        const total = visible.reduce(function (sum, node) { return sum + countWords(node); }, 0);
        const branches = visible.reduce(function (sum, node) { return sum + countBranches(node); }, 0);
        const statsMessage = total.toLocaleString() + ' clickable entries · ' + branches.toLocaleString() + ' branches';
        stats.textContent = window.ProjectI18n ? window.ProjectI18n.t(statsMessage) : statsMessage;
        if (!visible.length || !total) {
            const empty = document.createElement('p');
            empty.className = 'word-tree-empty';
            empty.textContent = query ? 'No matching entries. Try another search.' : 'No suggestion data is available.';
            treeContent.appendChild(empty); return;
        }
        visible.forEach(function (node) { renderNode(node, treeContent, 0, Boolean(query)); });
    }

    function openDetails(item, button) {
        lastWordButton = button || null;
        detailCategory.textContent = item.language + ' · ' + (window.ProjectI18n ? window.ProjectI18n.t(item.group) : item.group);
        detailTitle.textContent = item.name;
        detailDescription.textContent = localizedDescription(item);
        detailCode.textContent = item.code || item.raw.insert || item.name;
        detailCopyStatus.textContent = '';
        detailModal.hidden = false;
        $('wordDetailClose').focus();
    }
    function closeDetails() {
        detailModal.hidden = true;
        if (lastWordButton && document.contains(lastWordButton)) lastWordButton.focus();
    }
    function openTree() {
        returnFocusTo = document.activeElement;
        treeModal.hidden = false;
        model = buildTree();
        expandAll = false;
        renderTree();
        $('wordTreeClose').focus();
    }
    function closeTree() {
        if (!detailModal.hidden) closeDetails();
        treeModal.hidden = true;
        if (returnFocusTo && document.contains(returnFocusTo)) returnFocusTo.focus();
        else openButton.focus();
    }
    function copyExample() {
        const code = detailCode.textContent || '';
        if (!code) return;
        const fallback = function () {
            const box = document.createElement('textarea');
            box.value = code; box.setAttribute('readonly', ''); box.style.position = 'fixed'; box.style.opacity = '0';
            document.body.appendChild(box); box.select();
            let copied = false;
            try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
            box.remove();
            detailCopyStatus.textContent = copied ? 'Copied.' : 'Copy was not available in this browser.';
        };
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(code).then(function () { detailCopyStatus.textContent = 'Copied.'; }).catch(fallback);
        } else fallback();
    }

    openButton.addEventListener('click', openTree);
    $('wordTreeRefresh').addEventListener('click', function () { model = buildTree(); renderTree(); });
    $('wordTreeClose').addEventListener('click', closeTree);
    $('wordTreeFooterClose').addEventListener('click', closeTree);
    $('wordDetailClose').addEventListener('click', closeDetails);
    $('wordDetailCopy').addEventListener('click', copyExample);
    searchInput.addEventListener('input', renderTree);
    languageFilter.addEventListener('change', renderTree);
    $('wordTreeExpand').addEventListener('click', function () { expandAll = true; renderTree(); });
    $('wordTreeCollapse').addEventListener('click', function () { expandAll = false; renderTree(); });
    treeModal.addEventListener('click', function (event) { if (event.target === treeModal) closeTree(); });
    detailModal.addEventListener('click', function (event) { if (event.target === detailModal) closeDetails(); });
    function getFocusableElements(container) {
        const selector = 'a[href], area[href], input:not([type="hidden"]), select, textarea, button, summary, iframe, object, embed, [contenteditable="true"], [tabindex]';
        return Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (element) {
            return !element.disabled &&
                element.getAttribute('aria-hidden') !== 'true' &&
                !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
                element.tabIndex >= 0 &&
                element.getClientRects().length > 0;
        });
    }

    document.addEventListener('keydown', function (event) {
        const activeModal = !detailModal.hidden ? detailModal : !treeModal.hidden ? treeModal : null;
        if (!activeModal) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            if (activeModal === detailModal) closeDetails();
            else closeTree();
            return;
        }
        if (event.key !== 'Tab') return;

        const focusable = getFocusableElements(activeModal);
        if (!focusable.length) {
            event.preventDefault();
            return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const focusIsOutside = !activeModal.contains(document.activeElement);

        if (event.shiftKey && (document.activeElement === first || focusIsOutside)) {
            event.preventDefault();
            event.stopPropagation();
            last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || focusIsOutside)) {
            event.preventDefault();
            event.stopPropagation();
            first.focus();
        }
    });
})();