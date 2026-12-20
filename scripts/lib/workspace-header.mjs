/**
 * Shared source assembly for the workspace header.
 * The browser-facing page and standalone bundle both consume header.html.
 */
export function assembleWorkspaceHeader(documentHtml, headerMarkup) {
    const marker = '<!-- WORKSPACE_HEADER -->';
    const occurrences = documentHtml.split(marker).length - 1;
    if (occurrences !== 1) {
        throw new Error('index.html must contain exactly one workspace header placeholder; found ' + occurrences + '.');
    }
    const markup = String(headerMarkup || '').trim();
    if (!markup || !/<header\b[\s\S]*<\/header\s*>/i.test(markup)) {
        throw new Error('The workspace header source must contain a complete header element.');
    }
    return documentHtml.replace(marker, markup);
}

/** Insert the independently maintained permanent workspace rails. */
export function assembleWorkspaceRails(documentHtml, railsMarkup) {
    const marker = '<!-- WORKSPACE_RAILS -->';
    const occurrences = documentHtml.split(marker).length - 1;
    if (occurrences !== 1) {
        throw new Error('index.html must contain exactly one workspace rails placeholder; found ' + occurrences + '.');
    }
    const markup = String(railsMarkup || '').trim();
    if (!markup || !/id=["']workspaceLeftRail["'][\s\S]*id=["']workspaceRightRail["']/.test(markup)) {
        throw new Error('The workspace rails source must contain both left and right rails.');
    }
    return documentHtml.replace(marker, markup);
}
