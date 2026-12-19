# Workspace Menu and Side Panel Replacement Plan

**Status:** Phase 0 — implementation inventory in progress  
**Target branch:** `main`  
**Created:** 2026-12-19  
**Reference:** Conversation attachment `header (1).html`  
**Purpose:** Replace the current split/overlapping workspace navigation with one coherent menu and side-panel experience modeled on the supplied reference, while preserving existing editor capabilities and the standalone build.

## 1. Target experience

The supplied reference defines three coordinated UI regions:

1. **Top application menu:** compact brand area, menu groups, dropdowns, keyboard-hint labels, outside-click/Escape dismissal, and a right-side panel toggle.
2. **Left workspace rail and panel:** a narrow activity rail that switches the content shown in an expandable side panel.
3. **Right workspace rail and panel:** an independent activity rail and expandable panel on the opposite side.

The reference is a visual/interaction prototype, not a feature specification. Its sample Explorer, Git, Extensions, Outline, Properties, Bookmarks, Run, and Terminal entries must not be presented as working project capabilities unless mapped to existing project functionality. Unsupported actions remain absent or explicitly disabled; no fake handlers or dead links will be introduced.

## 2. Current repository facts to preserve

- `index.html` remains the canonical application markup.
- `src/features/workspace/header/` currently contains `header.html`, `header.css`, and `header.js`. The current header module is a visual menu-bar preview and its entries are placeholders.
- `src/features/workspace/drawers/drawer-controller.js` is a shared accessible drawer controller. It provides open/close state, backdrop handling, Escape dismissal, focus trapping, focus restoration, and mutual exclusion through `workspace-drawer-open`.
- `src/features/workspace/file-manager/file-manager-drawer.js` configures the existing file-manager drawer using that shared controller.
- `src/features/workspace/app-menu/app-menu-controller.js` contains a separate legacy dropdown/action controller. Its consumers must be traced before it is changed or removed.
- `src/features/workspace/search/search-header.css` currently owns substantial existing header layout and visual rules, including the current header, side controls, and menu-bar styles. Ownership must be migrated carefully to avoid cascade regressions.
- `scripts/build-test-editor.mjs` has an explicit asset manifest. Any new CSS/JS source must be registered in the same order as its references in `index.html`.
- Classic scripts/IIFEs and current initialization order remain in force. No bundler/runtime dependency is to be added.
- The standalone single-file build and all existing functional controls must remain operational.

## 3. Intended ownership model

| Area | Intended owner | Responsibility |
|---|---|---|
| Top header markup | `src/features/workspace/header/header.html` (or an explicitly documented canonical fragment strategy) | Header structure and semantic slots |
| Top header styling | `src/features/workspace/header/header.css` | Header layout, dropdown visuals, responsive behavior, themes, motion |
| Top header behavior | `src/features/workspace/header/header.js` | Menu lifecycle, keyboard/outside-click behavior, panel toggle coordination |
| Menu actions | Existing feature controllers / explicit action adapters | Invoke real project capabilities; no duplicate business logic |
| Side-panel shared lifecycle | `src/features/workspace/drawers/drawer-controller.js` | Accessibility, focus, backdrop, mutual exclusion |
| Left/right panel presentation | Dedicated workspace panel modules/styles, selected after inventory | Activity rails, panel switching, expand/collapse, responsive layout |
| Legacy app-menu | `src/features/workspace/app-menu/app-menu-controller.js` | Retain only if verified consumers still require it; otherwise retire after migration |
| Search/header legacy styles | `src/features/workspace/search/search-header.css` | Search-specific styling only after safe extraction |

The exact left/right panel feature mapping is intentionally not hard-coded until the existing DOM controls and their dependencies have been inventoried. Existing file-manager, toolbar, settings, search, history, language, build metadata, and element-inspector controls must each retain a clear destination.

## 4. Implementation phases

### Phase 0 — Revalidate and map the current implementation

- Confirm the current `main` commit and inspect the current header markup in `index.html`.
- Inventory all header buttons, IDs, event listeners, drawers, backdrops, and panel controllers.
- Trace every consumer of `EditorAppMenu`, `EditorDrawerController`, and the current header module.
- Compare the actual application controls with the supplied prototype.
- Record CSS ownership, stylesheet order, script order, and cache versions.
- Establish baseline checks: JavaScript syntax, unit tests, standalone build, and diff whitespace validation.

**Exit criteria:** A verified control-to-feature map, dependency map, and baseline test record. No removal or replacement based only on assumptions.

### Phase 1 — Finalize the replacement structure and behavior contract

- Define one top header and two coordinated side-panel regions.
- Map each existing working feature to a top menu action, left panel, right panel, or persistent header control.
- Define which panels can coexist. Default behavior should avoid overlapping drawers and must reuse the shared drawer accessibility contract where applicable.
- Specify keyboard behavior, focus handling, Escape/outside-click behavior, reduced-motion behavior, RTL/LTR alignment, and mobile layout.
- Keep menu labels and translations aligned in Persian and English.
- Mark unsupported prototype-only entries as omitted, not fake functionality.

**Exit criteria:** The mapping and interaction contract are documented before structural changes.

### Phase 2 — Build the new header and menu system

- Make the header module the single owner of the top navigation markup, styles, and interaction lifecycle.
- Consolidate the existing preview menu and current functional header without losing current controls.
- Replace placeholder-only items with adapters to existing actions only when their behavior is verified.
- Keep menu state mutually exclusive and support pointer, keyboard, Escape, and outside-click interaction.
- Preserve the build timestamp/version display and current search/history/language/settings/inspector affordances until each has a verified new location.
- Register changed assets and update exact cache versions in `index.html`.

**Exit criteria:** One top header source, no duplicate visible header, all mapped current actions remain functional, and no placeholder claims of functionality.

### Phase 3 — Implement the coordinated left and right workspace panels

- Use the supplied activity-rail/panel pattern as the visual model.
- Reuse `EditorDrawerController` behavior where it fits; extend the shared controller only when the extension remains generic and backward-compatible.
- Give left and right panels explicit ownership, stable IDs, accessible labels, and panel-switching state.
- Integrate current file-manager and toolbar/inspector/settings capabilities through their existing controllers rather than duplicating feature logic.
- Preserve panel focus, close controls, backdrop behavior, and mutually exclusive opening rules.
- Add responsive behavior suitable for narrow phone screens.

**Exit criteria:** Both panel regions open, close, switch views, and preserve the current underlying feature workflows without overlapping or trapping the user.

### Phase 4 — Migrate styles and retire duplicate/legacy presentation

- Move header-owned selectors from `search-header.css` into `header.css` in small, verified batches.
- Keep search-specific styles in the search feature.
- Remove old markup/styles/controllers only after repository-wide reference checks prove they are unused.
- Do not delete `app-menu-controller.js` until its consumers and actions have been migrated or proven obsolete.
- Preserve theme tokens, cascade order, and all current responsive breakpoints.

**Exit criteria:** Clear CSS/JS ownership, no duplicate visible header, and no orphaned active event handlers or selectors.

### Phase 5 — Tests and regression verification

- Add unit tests for menu open/close, mutual exclusion, Escape, outside click, keyboard access, and cleanup.
- Add tests for left/right panel switching, accessibility state, mutual exclusion, focus restoration, and reduced-motion-independent state.
- Run `node --check` on changed JavaScript.
- Run `npm test`, `npm run build:main`, and `git diff --check`.
- Verify the standalone output embeds every source asset in the exact manifest order.
- Perform manual checks in Persian RTL and English LTR, desktop and phone widths, light and dark themes.
- Record manual checks separately from automated test results.

**Exit criteria:** Automated checks pass, manual scenarios are recorded, and any unverified behavior is explicitly listed.

### Phase 6 — Documentation and completion

- Update the architecture inventory and step-by-step runbook.
- Record final file ownership, load order, feature mapping, tests, and known limitations.
- Mark this plan complete only after the old header has actually been replaced and regression checks have passed.

## 5. Non-negotiable guardrails

- Work on `main`, as previously requested.
- Preserve `script.js` as the composition root.
- Never delete or casually modify protected files:
  - `tools/build-single-file.js`
  - `tools/DO_NOT_DELETE.txt`
  - `script.js`
- `scripts/build-test-editor.mjs` may be changed only to maintain the explicit standalone asset manifest.
- Never manually edit generated `index-test-etitor.html`.
- Do not add a runtime package or bundler.
- Do not change autosave (120 ms) or dirty reset (700 ms) timing.
- Preserve existing feature behavior and extend APIs rather than overwriting them.
- Do not reintroduce Cloudflare deployment work.
- Do not claim CI or Pages success until the corresponding workflow confirms it.
- Stage/commit only explicitly selected paths; never use broad staging.

## 6. Progress log

| Phase | Status | Notes |
|---|---|---|
| 0. Revalidate and map | In progress | Reference inspected; repository dependency and DOM inventory underway. |
| 1. Structure/behavior contract | Not started | Depends on verified Phase 0 mapping. |
| 2. Header/menu replacement | Not started | |
| 3. Left/right panels | Not started | |
| 4. Style/legacy migration | Not started | |
| 5. Tests/regression | Not started | |
| 6. Documentation/completion | Not started | |
