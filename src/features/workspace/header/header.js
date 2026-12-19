/* Header presentation module.
 * Intentionally contains no feature actions or business logic.
 * Menus, search, file management, settings and toolbar behavior belong
 * to their respective feature modules and are mounted through header slots.
 */
(() => {
  'use strict';

  const header = document.querySelector('.workspace-header');
  if (!header) return;

  // Presentation-only readiness marker for future header composition.
  header.dataset.headerLayoutReady = 'true';
})();
