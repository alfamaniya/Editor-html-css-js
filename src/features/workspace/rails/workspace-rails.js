/* Move the existing controls into the permanent rails; preserve IDs and listeners. */
(function (global) {
  'use strict';
  function init(document) {
    const left = document.getElementById('workspaceLeftRailControls');
    const right = document.getElementById('workspaceRightRailControls');
    const fileManagerButton = document.getElementById('fileManagerOpenButton');
    const toolbar = document.querySelector('#toolbarSidebar .pane-label > .toolbar');
    if (!left || !right || !fileManagerButton || !toolbar) return false;
    left.appendChild(fileManagerButton);
    const icons = {
      btnDownload: '⬇', btnReset: '↻', btnClear: '⌫', btnClearAll: '✕',
      btnFontDec: 'A−', btnFontInc: 'A+', btnHelp: '?', btnWordTree: '⌘', feLibraryBtn: '▤'
    };
    Array.from(toolbar.querySelectorAll(':scope > button')).forEach(function (button) {
      button.classList.add('workspace-rail-button');
      button.dataset.railIcon = icons[button.id] || '•';
      if (!button.hasAttribute('aria-label')) {
        button.setAttribute('aria-label', button.getAttribute('title') || button.textContent.trim());
      }
      right.appendChild(button);
    });
    return true;
  }
  if (!global.document) return;
  if (global.document.readyState === 'loading') {
    global.document.addEventListener('DOMContentLoaded', function () { init(global.document); }, { once: true });
  } else { init(global.document); }
})(window);
