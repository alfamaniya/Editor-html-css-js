/* Header presentation module: deliberately no feature actions or business logic. */
(() => {
  'use strict';

  const preview = document.querySelector('.workspace-header-preview');
  if (!preview) return;

  preview.dataset.headerLayoutReady = 'true';
})();
