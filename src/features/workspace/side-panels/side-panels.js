/* Synchronize the permanent activity rails with the existing workspace panels. */
(function (global) {
  'use strict';
  function create(options) {
    const document = options && options.document || global.document;
    if (!document) return null;
    const explorer = document.getElementById('fileManagerOpenButton');
    const searchRail = document.querySelector('[data-workspace-rail-action="search"]');
    const searchToggle = document.getElementById('searchExpandButton');
    const searchPanel = document.getElementById('searchPanel');
    const tools = document.getElementById('toolbarSidebarOpen');
    const inspector = document.getElementById('elementInspectorToggle');
    const inspectorPanel = document.getElementById('elementInspectorPanel');
    if (!explorer || !searchRail || !searchToggle || !searchPanel || !tools || !inspector || !inspectorPanel) return null;
    let destroyed = false;
    function setActive(button, active, attribute) {
      button.classList.toggle('is-active', Boolean(active));
      button.setAttribute(attribute, String(Boolean(active)));
    }
    function sync() {
      if (destroyed) return;
      setActive(explorer, explorer.getAttribute('aria-expanded') === 'true', 'aria-expanded');
      setActive(searchRail, !searchPanel.hidden, 'aria-expanded');
      setActive(tools, tools.getAttribute('aria-expanded') === 'true', 'aria-expanded');
      const inspectorMode = inspector.getAttribute('aria-pressed') === 'true';
      inspector.classList.toggle('is-active', inspectorMode || !inspectorPanel.hidden);
      inspector.setAttribute('aria-pressed', String(inspectorMode));
    }
    function onSearchClick() { searchToggle.click(); }
    searchRail.addEventListener('click', onSearchClick);
    document.addEventListener('click', sync);
    document.addEventListener('keydown', sync);
    sync();
    return Object.freeze({
      sync: sync,
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        searchRail.removeEventListener('click', onSearchClick);
        document.removeEventListener('click', sync);
        document.removeEventListener('keydown', sync);
      }
    });
  }
  global.EditorWorkspaceSidePanels = Object.freeze({ create: create });
  function init() {
    if (global.document) global.EditorWorkspaceSidePanels.create({ document: global.document });
  }
  if (global.document && global.document.readyState === 'loading') {
    global.document.addEventListener('DOMContentLoaded', init, { once: true });
  } else { init(); }
})(window);
