# Workspace Menu and Side Panel Replacement Plan

**Status:** Phase 4 — CSS ownership and legacy cleanup in progress  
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

## 2. Verified current repository facts

- `index.html` is the canonical page shell. The deployment/build assembler inserts the five maintained section fragments from `src/workspace/sections/` before publication or standalone bundling; the assembled `index.html` is the runtime document.
- The initial audit found **two stacked fixed headers**; Phase 2 consolidated them into one live header. The old preview class has since been renamed to `workspace-header-main` so the production header is no longer identified as a preview:
  - `#workspaceHeaderPreview`: 42px visual-only menu bar with File/Edit/Selection/View/Go/Run/Terminal/Help. Its menu items are spans with no actions.
  - `#workspaceHeader`: the existing functional header containing file-manager open, Undo/Redo, build metadata, search, Settings, Element Inspector, language, and toolbar-sidebar controls.
- `src/workspace/sections/header/` contains `header.html`, `header.css`, and `header.js`. The current JS controls only the visual preview menu; it does not connect menu entries to application features.
- `script.js` initializes `EditorAppMenu.create()` and provides the action map (new file, open files, save project, download, backup, undo/redo, find, clear actions, font size, HTML/CSS/JS tabs, preview refresh, tools, settings, help, libraries). The unified top menu now exposes the supported actions through native `<details>` groups and `[data-menu-action]` buttons; the controller closes open native dropdowns before dispatching actions.
- The current left-side project/file experience is `#fileExplorer`, opened by `#fileManagerOpenButton`. It includes file creation, search, type filtering, ordering, project file tabs/list, and a link to libraries. `src/features/workspace/file-manager/file-manager-drawer.js` configures it with the shared drawer controller.
- The current tools experience is `#toolbarSidebar`, opened by `#toolbarSidebarOpen`. It contains Download, Reset, Clear, Clear All, font size, Help, Word Tree, and Libraries actions. Its lifecycle is implemented separately in `src/features/workspace/toolbar/toolbar-sidebar.js`, including a separate backdrop, Escape handling, focus management, and coordination through `workspace-drawer-open`.
- The Element Inspector is a separate `#elementInspectorPanel` complementary panel, not currently part of either drawer.
- `src/features/workspace/drawers/drawer-controller.js` is a shared accessible drawer controller. It provides open/close state, backdrop handling, Escape dismissal, focus trapping, focus restoration, and mutual exclusion through `workspace-drawer-open`. The toolbar sidebar currently duplicates much of this lifecycle instead of using it.
- `src/features/workspace/app-menu/app-menu-controller.js` remains referenced by `script.js` as the active action dispatcher. Its obsolete `.app-menu-trigger` / `.app-menu-dropdown` handling has been removed; it now handles native `.workspace-menu-dropdown` closure and `data-menu-action` dispatch only.
- `src/features/workspace/search/search-header.css` currently owns substantial existing header layout and visual rules, including current header, side controls, and old menu-bar styles. The preview-specific styles also exist in `header.css`; the two ownership areas must be consolidated carefully.
- `src/features/workspace/side-panels/` now contains `side-panels.css` and `side-panels.js`. The left rail delegates to the existing file manager and search controls; the right rail delegates to the existing tools and inspector controls. Original feature controllers remain authoritative.
- `scripts/build-test-editor.mjs` has an explicit asset manifest. Any new CSS/JS source must be registered in the same order as its references in `index.html`.
- Classic scripts/IIFEs and current initialization order remain in force. No bundler/runtime dependency is to be added.
- The standalone single-file build and all existing functional controls must remain operational.

## 3. Source folder boundaries

The five structural page sections live together under `src/workspace/sections/`, each in its own folder: `header/`, `footer/`, `left-menu/`, `right-menu/`, and `main/`. Their HTML and section-owned CSS/JavaScript stay with the matching section. All other application capabilities remain under `src/features/`, each in its own feature folder. Workspace behavior modules such as drawers, file manager, search, rails, side panels, and menu dispatch remain under `src/features/workspace/`; they are capabilities/controllers, not structural page sections. Shared utilities remain under `src/shared/`.

## 4. Verified feature mapping and intended ownership

| Existing capability | Current location | Target location |
|---|---|---|
| New file / file creation | File Explorer `#feAddBtn` | Top menu File action; opens left Explorer panel and existing creation form |
| Open/manage project files | `#fileManagerOpenButton`, `#fileExplorer` | Left activity rail + Explorer panel |
| Undo / Redo | `#btnUndo`, `#btnRedo` | Persistent header controls and Edit menu |
| Save project | `saveProject()` closure in `script.js` | File menu action using existing save logic |
| Download / Reset / Clear / Clear All | `#toolbarSidebar` | Right activity rail + Tools panel; File menu may expose Download |
| Font size | `#btnFontDec`, `#btnFontInc` | Right Tools panel and View menu where appropriate |
| Search in code | `#searchExpandButton`, `#searchPanel` | Persistent header search and Edit/View menu action |
| HTML/CSS/JS tabs | `#tab-html`, `#tab-css`, `#tab-js` | View menu and existing editor tabs |
| Preview refresh | `editor-refresh-preview` event | View menu |
| Settings | `#btnSettings`, `#settingsScreen` | Top menu action; keep existing settings dialog |
| Element Inspector | `#elementInspectorToggle`, `#elementInspectorPanel` | Right activity rail panel/view, preserving current inspector controller |
| Help / Word Tree / Libraries | Existing buttons in `#toolbarSidebar` | Right Tools panel and Help menu; keep their existing feature handlers |
| Language toggle | `#languageToggleButton` | Persistent header control |
| Build timestamp/version | `#workspaceBuildDate`, `#workspaceBuildVersion` | Persistent header metadata |

**Panel behavior contract:**

- Desktop: left and right rails remain independently discoverable; selecting a rail item opens that side's content panel. A panel can be collapsed without losing the selected view.
- Phone/narrow view: side panels behave as overlays/drawers so editor space remains usable; opening one side closes the other.
- Left panel initially owns Explorer/project files. Search remains a compact header control; libraries can be opened from the existing feature action until a dedicated left view is verified.
- Right panel initially owns Tools and Element Inspector as distinct views. Inspector state and its existing controller remain authoritative.
- Settings, Word Tree, Help, and backup remain existing dialogs/screens; they are launched from menu actions rather than duplicated inside the new panel shell.
- Escape closes the active menu first, then an open side panel/dialog according to existing focus ownership. Outside click closes transient menus and overlays.
- RTL/LTR direction, reduced motion, focus visibility, focus restoration, and accessible names are required.
- The supplied reference's Git, Extensions, Terminal, debugger, breakpoint, Outline, Properties, and Bookmarks items are not current project features and will not be added as fake entries.

## 5. Intended ownership model

| Area | Intended owner | Responsibility |
|---|---|---|
| Top header markup | `src/workspace/sections/header/header.html` (or an explicitly documented canonical fragment strategy) | Header structure and semantic slots |
| Top header styling | `src/workspace/sections/header/header.css` | Header layout, dropdown visuals, responsive behavior, themes, motion |
| Top header behavior | `src/workspace/sections/header/header.js` | Menu lifecycle, keyboard/outside-click behavior, panel toggle coordination |
| Menu actions | Existing feature controllers / explicit action adapters | Invoke real project capabilities; no duplicate business logic |
| Side-panel shared lifecycle | `src/features/workspace/drawers/drawer-controller.js` | Accessibility, focus, backdrop, mutual exclusion |
| Left/right panel presentation | Dedicated workspace panel modules/styles, selected after inventory | Activity rails, panel switching, expand/collapse, responsive layout |
| Menu action dispatcher | `src/features/workspace/app-menu/app-menu-controller.js` | Dispatch supported `data-menu-action` items to existing feature actions and close native dropdowns |
| Search/header legacy styles | `src/features/workspace/search/search-header.css` | Search-specific styling only after safe extraction |

## 6. Implementation phases

### Phase 0 — Revalidate and map the current implementation

**Status: Complete.**

- Confirmed current header markup, header modules, drawer controllers, and panel contents on `main`.
- Traced `EditorAppMenu.create()` and its action map in `script.js`; confirmed the visible app-menu bar currently has metadata only and no action triggers.
- Identified duplicate drawer lifecycle logic in the toolbar sidebar.
- Established the feature mapping and panel behavior contract above.
- The plan commit itself triggered the repository validation and GitHub Pages workflows; those workflow runs are tracked separately and must be checked before claiming success.

**Exit criteria:** Verified control-to-feature map and dependency map. Met.

### Phase 1 — Finalize the replacement structure and behavior contract

- Define one top header and two coordinated side-panel regions.
- Map each existing working feature to a top menu action, left panel, right panel, or persistent header control.
- Define which panels can coexist. Default behavior should avoid overlapping drawers and must reuse the shared drawer accessibility contract where applicable.
- Specify keyboard behavior, focus handling, Escape/outside-click behavior, reduced-motion behavior, RTL/LTR alignment, and mobile layout.
- Keep menu labels and translations aligned in Persian and English.
- Mark unsupported prototype-only entries as omitted, not fake functionality.

**Exit criteria:** The mapping and interaction contract is documented before structural changes.

### Phase 2 — Build the new header and menu system

- Keep `index.html` as the single canonical source of top navigation markup; `header.css` and `header.js` own presentation and interaction. `header.html` is explicitly non-runtime to prevent duplicate markup sources.
- Consolidate the existing preview menu and current functional header without losing current controls.
- Replace placeholder-only items with adapters to existing actions only when their behavior is verified.
- Keep menu state mutually exclusive and support pointer, keyboard, Escape, and outside-click interaction.
- Preserve the build timestamp/version display and current search/history/language/settings/inspector affordances until each has a verified new location.
- Register changed assets and update exact cache versions in `index.html`.

**Exit criteria:** One top header source, no duplicate visible header, all mapped current actions remain functional, and no placeholder claims of functionality.

### Phase 3 — Implement the coordinated left and right workspace panels

**Current implementation slice:** Permanent left/right activity rails wrap the existing file-manager, search, tools, and inspector controls. The original feature controllers remain authoritative; the rails only delegate and reflect their state. A MutationObserver also reflects panel visibility changes originating from the preview iframe. The Inspector now closes conflicting drawers and is itself closed when another workspace drawer opens. A dedicated unit test covers rail delegation, state synchronization, and listener cleanup.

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

## 6. Non-negotiable guardrails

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

## 7. Progress log

| Phase | Status | Notes |
|---|---|---|
| 0. Revalidate and map | Complete | Duplicate headers, visible controls, panel owners, and legacy action map verified. |
| 1. Structure/behavior contract | Complete | Existing controls mapped; desktop/mobile, accessibility, and RTL/LTR behavior specified. |
| 2. Header/menu replacement | Automated checks passed; manual verification pending | One header now owns the top menu and preserves the existing action map. The previous visual-only header and duplicate functional header were consolidated. |
| 3. Left/right panels | Automated checks passed; manual verification pending | Added permanent left/right activity rails for Explorer, Search, Tools, and Element Inspector; existing feature controllers remain authoritative. Drawer/inspector mutual exclusion is coordinated. |
| 4. Style/legacy migration | In progress | Header-shell/menu styles moved to header.css; search-header.css owns only search-widget styling; preview naming removed; obsolete legacy app-menu trigger handling removed after confirming no live markup consumers. Remaining cross-file dead-selector checks continue. |
| 5. Tests/regression | In progress | Latest validation run passed syntax checks, whitespace checks, focused unit tests, standalone build, and build-output verification. Manual device/browser checks remain. |
| 6. Documentation/completion | Not started | |
