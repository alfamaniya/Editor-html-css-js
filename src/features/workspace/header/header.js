/* Header presentation module: dropdown navigation only; menu entries remain visual placeholders. */
(() => {
  'use strict';

  const header = document.querySelector('.workspace-header-preview');
  if (!header) return;

  const menus = Array.from(header.querySelectorAll('.workspace-menu-dropdown'));
  const root = document.documentElement;

  function positionMenu(menu) {
    if (!menu.open) return;
    const summary = menu.querySelector(':scope > summary');
    const popup = menu.querySelector(':scope > .workspace-menu-popup');
    if (!summary || !popup) return;

    const rect = summary.getBoundingClientRect();
    const rtl = root.dir === 'rtl';
    const width = Math.min(Math.max(popup.scrollWidth, 188), window.innerWidth - 16);
    const left = rtl
      ? Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8))
      : Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));

    popup.classList.add('is-floating');
    popup.style.left = left + 'px';
    popup.style.top = Math.min(rect.bottom + 7, window.innerHeight - 80) + 'px';
    popup.style.maxHeight = Math.max(120, window.innerHeight - rect.bottom - 16) + 'px';
  }

  function closeMenu(menu) {
    menu.open = false;
    const popup = menu.querySelector(':scope > .workspace-menu-popup');
    if (popup) {
      popup.classList.remove('is-floating');
      popup.style.removeProperty('left');
      popup.style.removeProperty('top');
      popup.style.removeProperty('max-height');
    }
  }

  menus.forEach((menu) => {
    menu.addEventListener('toggle', () => {
      if (menu.open) {
        menus.forEach((other) => {
          if (other !== menu && other.open) closeMenu(other);
        });
        positionMenu(menu);
      } else {
        const popup = menu.querySelector(':scope > .workspace-menu-popup');
        if (popup) {
          popup.classList.remove('is-floating');
          popup.style.removeProperty('left');
          popup.style.removeProperty('top');
          popup.style.removeProperty('max-height');
        }
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) menus.forEach(closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openMenu = menus.find((menu) => menu.open);
    if (!openMenu) return;
    closeMenu(openMenu);
    openMenu.querySelector(':scope > summary')?.focus();
  });

  const repositionOpenMenus = () => menus.forEach(positionMenu);
  window.addEventListener('resize', repositionOpenMenus, { passive: true });
  window.addEventListener('scroll', repositionOpenMenus, true);
  window.addEventListener('editor-language-change', repositionOpenMenus);

  header.dataset.headerLayoutReady = 'true';
})();
