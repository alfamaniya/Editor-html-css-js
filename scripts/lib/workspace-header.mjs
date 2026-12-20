/**
 * Shared source assembly for the five top-level workspace sections.
 * Both the browser page and standalone bundle consume the same feature markup.
 */
function replaceSection(documentHtml, marker, markup, validate, label) {
    const occurrences = documentHtml.split(marker).length - 1;
    if (occurrences !== 1) {
        throw new Error('index.html must contain exactly one ' + label + ' placeholder; found ' + occurrences + '.');
    }
    const source = String(markup || '').trim();
    if (!source || !validate(source)) {
        throw new Error('The ' + label + ' source is empty or incomplete.');
    }
    return documentHtml.replace(marker, source);
}

export function assembleWorkspaceSections(documentHtml, sections) {
    const required = [
        ['headerMarkup', '<!-- WORKSPACE_HEADER -->', /<header\\b[\\s\\S]*<\\/header\\s*>/i, 'workspace header'],
        ['leftMenuMarkup', '<!-- WORKSPACE_LEFT_MENU -->', /id=["']workspaceLeftRail["'][\\s\\S]*<\\/aside\\s*>/i, 'left menu'],
        ['rightMenuMarkup', '<!-- WORKSPACE_RIGHT_MENU -->', /id=["']workspaceRightRail["'][\\s\\S]*<\\/aside\\s*>/i, 'right menu'],
        ['mainMarkup', '<!-- WORKSPACE_MAIN -->', /<main\\b[^>]*id=["']workspaceMain["'][\\s\\S]*<\\/main\\s*>/i, 'main workspace'],
        ['footerMarkup', '<!-- WORKSPACE_FOOTER -->', /<footer\\b[^>]*id=["']workspaceFooter["'][\\s\\S]*<\\/footer\\s*>/i, 'workspace footer']
    ];
    let result = documentHtml;
    for (const [key, marker, pattern, label] of required) {
        result = replaceSection(result, marker, sections?.[key], value => pattern.test(value), label);
    }
    return result;
}

/** Legacy helpers retained for focused compatibility tests. */
export function assembleWorkspaceHeader(documentHtml, headerMarkup) {
    return replaceSection(documentHtml, '<!-- WORKSPACE_HEADER -->', headerMarkup,
        value => /<header\\b[\\s\\S]*<\\/header\\s*>/i.test(value), 'workspace header');
}

export function assembleWorkspaceRails(documentHtml, railsMarkup) {
    return replaceSection(documentHtml, '<!-- WORKSPACE_RAILS -->', railsMarkup,
        value => /id=["']workspaceLeftRail["'][\\s\\S]*id=["']workspaceRightRail["']/.test(value), 'workspace rails');
}
