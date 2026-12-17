(function () {
    'use strict';
    const versionNode = document.getElementById('workspaceBuildVersion');
    const dateNode = document.getElementById('workspaceBuildDate');
    if (!versionNode || !dateNode) return;
    const metadata = window.EditorBuildInfo || {};
    const versionMeta = document.querySelector('meta[name="app-version"]');
    const lastChangedAt = metadata.lastChangedAt ? new Date(metadata.lastChangedAt) : new Date(document.lastModified);
    const hasValidDate = Number.isFinite(lastChangedAt.getTime());
    const version = typeof metadata.version === 'string' && metadata.version
        ? metadata.version
        : (versionMeta ? versionMeta.content : 'نامشخص');
    versionNode.textContent = 'v' + version;
    if (hasValidDate) {
        const locale = document.documentElement.lang === 'fa' ? 'fa-IR' : 'en-GB';
        dateNode.textContent = new Intl.DateTimeFormat(locale, {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        }).format(lastChangedAt);
        dateNode.dateTime = lastChangedAt.toISOString();
        dateNode.title = metadata.commit
            ? 'Commit ' + metadata.commit + ' · ' + lastChangedAt.toISOString()
            : lastChangedAt.toISOString();
    } else {
        dateNode.textContent = 'نامشخص';
    }
    if (versionMeta) versionMeta.content = version;
})();
