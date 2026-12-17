// File download and project export workflows, isolated from modal UI.
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const window = config.window || global;
        const document = config.document || window.document;
        const URLApi = config.URL || window.URL;
        const BlobCtor = config.Blob || window.Blob;
        const projectPort = config.projectPort;
        const documentBuilder = config.documentBuilder;
        const getEnabledLibraries = typeof config.getEnabledLibraries === 'function' ? config.getEnabledLibraries : function () { return []; };
        const showToast = typeof config.showToast === 'function' ? config.showToast : function () {};
        const setTimer = config.setTimeout || window.setTimeout.bind(window);

        if (!document || !projectPort || !documentBuilder || typeof BlobCtor !== 'function' || !URLApi) {
            throw new TypeError('ExportController requires document, projectPort, documentBuilder, Blob, and URL.');
        }

function downloadFile(content, filename, mime) {
            let url = '';
            let anchor = null;
            try {
                if (!window.URL || typeof window.URLApi.createObjectURL !== 'function') {
                    throw new Error('This browser does not support file downloads from the editor.');
                }
                const blob = new BlobCtor([content], { type: mime || 'text/plain;charset=utf-8' });
                url = URLApi.createObjectURL(blob);
                anchor = document.createElement('a');
                anchor.href = url;
                anchor.download = filename;
                anchor.rel = 'noopener';
                anchor.style.position = 'fixed';
                anchor.style.left = '-10000px';
                anchor.style.top = '0';
                document.body.appendChild(anchor);
                anchor.click();

                // Some browsers need the object URL to remain available after the click.
                setTimer(function() {
                    if (anchor && anchor.parentNode) anchor.parentNode.removeChild(anchor);
                    if (url) URLApi.revokeObjectURL(url);
                }, 60000);
                return true;
            } catch (error) {
                if (anchor && anchor.parentNode) anchor.parentNode.removeChild(anchor);
                if (url) {
                    try { URLApi.revokeObjectURL(url); } catch (revokeError) {}
                }
                throw error;
            }
        }

        function sanitizeFilename(name) {
            let s = String(name || 'my-project').trim();
            s = s.replace(/[\\/:*?"<>|]+/g, '-');
            s = s.replace(/\s+/g, '-');
            s = s.replace(/-+/g, '-');
            s = s.replace(/^-|-$/g, '');
            if (!s) s = 'my-project';
            return s.substring(0, 50);
        }
        function buildLibsTextFile() {
            const enabledLibs = getEnabledLibraries();
            if (!enabledLibs.length) return '/* No active libraries */\n';
            const lines = [];
            lines.push('/* ====================================================');
            lines.push('   Active project libraries');
            lines.push('   Date: ' + new Date().toLocaleString('en-US'));
            lines.push('   Count: ' + enabledLibs.length);
            lines.push('   ==================================================== */');
            lines.push('');
            enabledLibs.forEach(function(lib, i) {
                lines.push('/* ====================================================');
                lines.push('   [' + (i + 1) + '] ' + documentBuilder.safeCommentLabel(lib.name) + '  (' + lib.type.toUpperCase() + ')');
                lines.push('   ==================================================== */');
                lines.push(lib.code);
                lines.push('');
            });
            return lines.join('\n');
        }
        function reportExportResult(filename) {
            if (documentBuilder.getLastExportDependencyWarnings().length) {
                showToast('Download requested. Local references were preserved: ' + documentBuilder.getLastExportDependencyWarnings().join(', '),'error');
            } else {
                showToast('Download requested for ' + filename + '. If it does not appear, check the browser downloads list and site download permissions.','info');
            }
        }
        function downloadSingle(name) {
            const safe = sanitizeFilename(name);
            try {
                const content = documentBuilder.buildDocument(true);
                downloadFile(content,safe + '.html','text/html;charset=utf-8');
                reportExportResult(safe + '.html');
            } catch (error) {
                showToast('Could not create the download: ' + String(error && error.message ? error.message : error),'error');
            }
        }
        function downloadBundle(name) {
            const safe = sanitizeFilename(name);
            try {
                const html = documentBuilder.buildDocument(true,safe);
                const css = documentBuilder.buildAllCssCombined();
                const js = documentBuilder.buildAllJsCombined();
                const files = [
                    {content:html,filename:safe + '.html',mime:'text/html;charset=utf-8'},
                    {content:css,filename:safe + '.css',mime:'text/css;charset=utf-8'},
                    {content:js,filename:safe + '.js',mime:'text/javascript;charset=utf-8'},
                    {content:buildLibsTextFile(),filename:safe + '.libs.txt',mime:'text/plain;charset=utf-8'}
                ];
                files.forEach(function(file,index) {
                    setTimer(function() {
                        try { downloadFile(file.content,file.filename,file.mime); }
                        catch (error) {
                            showToast('Could not create ' + file.filename + ': ' + String(error && error.message ? error.message : error),'error');
                        }
                    },index * 300);
                });
                if (documentBuilder.getLastExportDependencyWarnings().length) {
                    showToast('Download requests sent. Local references were preserved: ' + documentBuilder.getLastExportDependencyWarnings().join(', '),'error');
                } else {
                    showToast('Download requests sent for 4 files. Your browser may ask permission for multiple downloads.','info');
                }
            } catch (error) {
                showToast('Could not prepare the download bundle: ' + String(error && error.message ? error.message : error),'error');
            }
        }

        function getDownloadBaseName() {
            const snapshot = projectPort.getSnapshot();
            const activeFile = snapshot.files.find(function(file) { return file.id === snapshot.activeFileId; });
            if (!activeFile || !activeFile.name) return 'my-project';
            // Use the name saved in File Explorer, removing only a matching file extension.
            const extension = /\.(html?|css|mjs|js)$/i;
            return sanitizeFilename(activeFile.name.replace(extension, '')) || 'my-project';
        }
        

        return Object.freeze({
            downloadFile: downloadFile,
            sanitizeFilename: sanitizeFilename,
            downloadSingle: downloadSingle,
            downloadBundle: downloadBundle,
            getDownloadBaseName: getDownloadBaseName
        });
    }

    global.EditorExportController = Object.freeze({ create: create });
})(window);
