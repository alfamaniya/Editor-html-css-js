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
    if (!explorer || !searchToggle || !searchPanel || !tools || !inspector || !inspectorPanel) return null;
    let destroyed = false;
    function setActive(button, active, attribute) {
      button.classList.toggle('is-active', Boolean(active));
      const value = String(Boolean(active));
      if (button.getAttribute(attribute) !== value) button.setAttribute(attribute, value);
    }
    function sync() {
      if (destroyed) return;
      setActive(explorer, explorer.getAttribute('aria-expanded') === 'true', 'aria-expanded');
      if (searchRail) setActive(searchRail, !searchPanel.hidden, 'aria-expanded');
      setActive(tools, tools.getAttribute('aria-expanded') === 'true', 'aria-expanded');
      const inspectorMode = inspector.getAttribute('aria-pressed') === 'true';
      inspector.classList.toggle('is-active', inspectorMode || !inspectorPanel.hidden);
      const inspectorValue = String(inspectorMode);
      if (inspector.getAttribute('aria-pressed') !== inspectorValue) inspector.setAttribute('aria-pressed', inspectorValue);
    }
    function onSearchClick() { searchToggle.click(); }
    if (searchRail) searchRail.addEventListener('click', onSearchClick);
    document.addEventListener('click', sync);
    document.addEventListener('keydown', sync);
    const observer = typeof global.MutationObserver === 'function'
      ? new global.MutationObserver(sync)
      : null;
    if (observer) {
      observer.observe(explorer, { attributes: true, attributeFilter: ['aria-expanded'] });
      observer.observe(searchPanel, { attributes: true, attributeFilter: ['hidden'] });
      observer.observe(tools, { attributes: true, attributeFilter: ['aria-expanded'] });
      observer.observe(inspector, { attributes: true, attributeFilter: ['aria-pressed'] });
      observer.observe(inspectorPanel, { attributes: true, attributeFilter: ['hidden'] });
    }
    sync();
    return Object.freeze({
      sync: sync,
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        if (searchRail) searchRail.removeEventListener('click', onSearchClick);
        document.removeEventListener('click', sync);
        document.removeEventListener('keydown', sync);
        if (observer) observer.disconnect();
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
