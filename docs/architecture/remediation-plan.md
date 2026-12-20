# Repository Remediation Plan

**Status:** Planned — not yet started  
**Target branch:** `main`  
**Created:** 2026-12-19  
**Purpose:** Record the proposed remediation work for a future implementation phase. This document does not authorize or perform the fixes by itself.

## Goals

- Correct verified defects without introducing regressions.
- Give each feature and module a clear ownership boundary.
- Complete CSS and JavaScript separation incrementally.
- Preserve the current application behavior and the standalone single-file build.
- Keep architecture documentation aligned with the actual repository.

## Phase 0 — Revalidate the audit

Before changing code, inspect the current `main` branch again. Findings from the preceding review are leads to verify, not assumptions to implement blindly.

- Confirm the exact current commit and working tree state.
- Recheck stylesheet and script cache-busting versions in `index.html`.
- Verify script and stylesheet load order against `scripts/build-test-editor.mjs`.
- Inspect the current header implementation and compare `header.html` with the markup actually rendered by `index.html`.
- Verify which legacy app-menu selectors and actions still exist and whether any are referenced.
- Reproduce reported RTL/LTR, cascade, focus, and dropdown issues.
- Record baseline results for unit tests, syntax checks, standalone build, and GitHub Actions.

**Exit criteria:** A short verified issue list with file paths, evidence, severity, and a baseline test result.

## Phase 1 — Stabilize the workspace header

1. Correct cache-busting versions for changed assets; verify each version belongs to the exact asset it names.
2. Establish one authoritative source for header markup. Decide whether `header.html` is a maintained source fragment or a reference/template; do not leave two independently edited copies.
3. Move header-owned CSS rules into `src/workspace/sections/header/header.css`.
4. Remove only confirmed duplicate or header-owned rules from `src/features/workspace/search/search-header.css`; keep search-specific styling there.
5. Make direction, alignment, popup placement, and responsive behavior work in both Persian RTL and English LTR.
6. Improve keyboard focus, Escape/outside-click behavior, and semantic menu interaction without connecting placeholder menu actions unless separately requested.
7. Keep existing functional workspace controls intact.

**Exit criteria:** One clear markup ownership model; no unintended duplicate header styling; verified RTL/LTR behavior; header interactions and focus behavior tested; standalone build includes the same result.

## Phase 2 — Resolve the legacy app-menu controller

Target: `src/features/workspace/app-menu/app-menu-controller.js` and its integration points.

- Trace initialization and all references from `script.js`, HTML, CSS, and other modules.
- Identify any still-used actions or shared behavior.
- Decide whether required behavior should be migrated to the current header/menu system.
- Remove obsolete initialization and code only after proving it has no remaining consumers.
- Do not restore removed legacy menus or silently discard useful actions.

**Exit criteria:** One intentional menu architecture, no dead initialization path, and no lost supported action.

## Phase 3 — Finish CSS ownership and separation

Review `style.css` and feature styles against the project's 11 capability groups:

1. Editor
2. Project & File Management
3. Preview
4. Code Assistance
5. Code Libraries
6. Element Inspector
7. Settings
8. Backup & Restore
9. Export
10. Workspace UI
11. Infrastructure

For each candidate extraction:

- Identify selectors, markup owners, JavaScript-generated states, shared tokens, and cascade dependencies.
- Keep global tokens, reset, and genuinely shared structural rules in shared styles.
- Move feature-specific rules only when ownership is clear.
- Update `index.html` and `scripts/build-test-editor.mjs` together.
- Preserve stylesheet order and theme/responsive behavior.
- Remove duplicate or dead rules only after repository-wide reference checks.

**Exit criteria:** The feature inventory accurately lists each stylesheet's responsibility and loading order; no visual regressions in light/dark themes and supported viewport sizes.

## Phase 4 — Continue JavaScript modularization

Review `script.js` for cohesive feature logic that can be separated safely.

- Preserve `script.js` as the application core/composition root.
- Extract only modules with clear responsibility and stable interfaces.
- Avoid circular dependencies, duplicate state, and duplicate global declarations.
- Preserve classic-script/IIFE compatibility and current initialization order.
- Register every new source file in `index.html` and the standalone build manifest in matching order.
- Extend existing APIs rather than overwriting them.

**Exit criteria:** Each extracted module has a documented responsibility and integration point; application startup and existing workflows remain functional.

## Phase 5 — Strengthen tests and quality checks

Add or improve tests where coverage is currently insufficient:

- Header behavior and menu lifecycle.
- Element Inspector integration.
- Backup/Restore end-to-end flow, including data integrity.
- Search/header integration where DOM behavior matters.
- Keyboard shortcuts and focus behavior.
- Theme and responsive layout checks.

For each implementation batch, run the applicable checks:

- `node --check` for changed JavaScript.
- `npm test`.
- `npm run build:main`.
- `git diff --check`.
- Relevant manual browser checks.

Do not treat passing unit tests as proof that the full UI works. Record manual checks separately, especially when they require a real browser/device.

**Exit criteria:** Automated checks pass, manual checks are recorded, and any untested behavior is explicitly listed.

## Phase 6 — Update architecture documentation

Keep these documents synchronized with verified implementation:

- `docs/architecture/implementation-roadmap.md`
- `docs/architecture/repository-architecture-and-modularization-plan.md`
- `docs/architecture/feature-separation-inventory.md`
- `docs/architecture/step-by-step-implementation-runbook.md`

Record which features are fully separated, partially separated, or still owned by the core. Update the runbook as work is completed; do not mark planned work as complete.

## Repository guardrails

- Make changes on `main`, as previously requested.
- Do not delete protected files:
  - `tools/build-single-file.js`
  - `tools/DO_NOT_DELETE.txt`
  - `script.js`
- Do not delete or repurpose `scripts/build-test-editor.mjs`; only update its build manifest when required.
- Do not manually edit generated `index-test-etitor.html`.
- Preserve `index.html` as the canonical HTML source unless a separately reviewed architecture decision changes that.
- Preserve classic scripts/IIFEs; do not introduce a bundler or runtime package without an explicit architecture decision.
- Preserve autosave timing (120 ms) and dirty-state reset timing (700 ms).
- Preserve the standalone single-file build.
- Do not re-enable or introduce Cloudflare deployment work unless requested.
- Never claim CI or Pages succeeded until the corresponding workflow result confirms it.
- Avoid broad staging operations; include only intentional file paths in commits.

## Completion definition

The remediation effort is complete only when:

- Every module has a clear responsibility and ownership boundary.
- Confirmed dead or duplicate code has been removed safely.
- CSS and JavaScript loading order matches the source and standalone build manifests.
- The standalone build works and preserves application behavior.
- Automated tests pass and required manual checks are documented.
- Architecture documents match the repository's actual state.

## Progress log

| Phase | Status | Notes |
|---|---|---|
| 0. Revalidate audit | Not started | Reconfirm all findings against current `main`. |
| 1. Stabilize header | Not started | Includes markup ownership, CSS, RTL/LTR, and accessibility. |
| 2. Resolve legacy app menu | Not started | Trace dependencies before any removal. |
| 3. CSS separation | Not started | Work incrementally by feature ownership. |
| 4. JavaScript modularization | Not started | Keep `script.js` as composition root. |
| 5. Tests and quality | Not started | Automated and manual verification. |
| 6. Documentation | Not started | Update alongside implementation. |
