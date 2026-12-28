# CHANGELOG

## Unreleased (2026-12-28)

### Fixed

- Addressed issue #4: derive the ZIP filename from the complete uploaded filename, removing only its final extension.
- Addressed issue #5: follow the slide order recorded in the PPTX presentation, resolve each picture through slide relationships, and place image links alongside slide text and tables. PPTX images remain in the attachments folder without a duplicate image section at the end.
- Bumped the Service Worker cache to v7 so installed PWA clients load the updated converter.

### Verification

- Added Playwright coverage for a dotted, non-ASCII PPTX filename and for slide order, image placement, and mixed text/table content.
- Follow-up E2E run [52207000939](https://github.com/pulipulichen/HTML-Doc-to-Markdown/actions/runs/52207000939), on commit `a7c1fe9ded1e50ea2a579aedf38bfe5f635e0cb9`, passed all 9 tests. GitHub Pages deployment run [52206999479](https://github.com/pulipulichen/HTML-Doc-to-Markdown/actions/runs/52206999479) also succeeded.
- E2E run [52206319939](https://github.com/pulipulichen/HTML-Doc-to-Markdown/actions/runs/52206319939), on commit `c93007c9f4f36da338cc4c353b3f0bb77dbe4e8a`, passed 8 tests and failed the new filename assertion because Playwright reported the generic suggested filename `download`. The test now checks the exact filename passed by the app to FileSaver; the first assertion did not establish whether the app chose the wrong filename.

## 0.0.2

### Added (0.0.2)

- Added one-click Markdown copy from the preview header.
- Added per-attachment image copy actions (alongside existing image download actions).
- Added a dedicated "Download MD" action in the Markdown preview header to export the current Markdown without ZIP packaging.
- Added URL input support to download a document and convert it directly to Markdown.
- Added support for converting Google Docs exports (`docx`) and Google Slides exports (`pptx`).
- Added support for converting Google Sheets exports (`xlsx`) from shared spreadsheet URLs.
- Added support for converting Google Drive links into direct-download URLs before processing.
- Added Markdown table preservation for tables in `docx`, `pptx`, `odt`, and `odp`.
- Added spreadsheet-to-Markdown table conversion for `xlsx` and `ods` files.
- Added multi-sheet Markdown output with per-sheet section headings to separate sheet content.
- Added a prefilled Google Doc sample URL for faster URL conversion testing.
- Added frontend internationalization with `en` and `zh-TW` translation dictionaries under `scripts/modules/i18n/`.
- Added language detection and persistence (`localStorage` + browser language fallback) with runtime UI language switching.
- Added Japanese (`ja`) UI localization, including a language-switcher option, translation dictionary, and browser-language detection support.
- Added a root `.jslintrc` to centralize browser/global JSHint configuration for app scripts and E2E tests.
- Added attachment image interactions: click-to-enlarge modal preview and per-image download actions in the attachments panel.
- Added Markdown (`.md`, `.markdown`) and HTML (`.html`, `.htm`) input support.
- Added extraction of embedded `data:image/...;base64,...` images from Markdown and HTML into attachment files, replacing data URIs with `attachments/` links.
- Prefixed single-image downloads with the source document filename (for example, `report_image_8.png`).
- Added previous/next navigation in the image preview modal, controllable by on-screen arrows or keyboard left/right keys.
- Added collapsible Markdown Preview and Attachments panels so either section can be focused while browsing results.
- Made the left action panel sticky on large screens while scrolling the preview column.

### Changed (0.0.2)

- Updated the app layout to a compact workspace: a narrow left action column plus a right preview column split into Markdown (top) and attachments (bottom).
- Updated the workspace behavior so the upload area remains full-width before conversion, then switches to the split layout only after results are available.
- Reduced header/drop-zone visual footprint for better 1280x720 usability.
- Updated preview controls and labels, including the shorter "Download ZIP" wording.
- Removed the explicit "Parsing completed successfully!" success banner after conversion.
- Removed the obsolete `scripts/main.js` bootstrap file by moving initialization directly into `event-bindings.js`.
- Updated Service Worker precache entries and cache version to reflect the script graph changes.
- Updated the Service Worker cache version so URL-conversion and table-support assets are refreshed correctly.
- Updated end-to-end tests to verify URL input, sample Google Doc URL content, and table-support messaging.
- Updated Playwright E2E coverage to validate i18n initialization, manual language switching, and language persistence after reload.
- Updated i18n E2E placeholder assertions to match the current "Google Drive / Docs / Slides / Sheets" localized copy.
- Split the previous monolithic E2E spec into logic-based files for language initialization, manual switching, and reload persistence scenarios.
- Updated E2E test comments and test titles to use consistent English wording.
- Downloaded third-party runtime libraries from CDN and vendored them under `scripts/vendor/` for local loading.
- Switched library references in `index.html`, `sw.js`, and `scripts/globals.js` from remote CDN URLs to local vendor paths.
- Added local `pdf.worker.min.js` loading and cached it through the Service Worker to improve offline reliability.
- Vendored the Tailwind CDN runtime as `scripts/vendor/tailwindcss.cdn.js` for offline-first usage.
- Updated Tailwind script loading and Service Worker cache entries to use local paths, and bumped the cache version to refresh existing clients.
- Refactored `scripts/main.js` into focused app modules (`messages`, `file-conversion`, `url-conversion`, `export-zip`, `event-bindings`) and kept `main.js` as a small bootstrap entry.
- Split previous `scripts/ui-utils.js` responsibilities into dedicated UI modules (`result-preview`, `image-modal`, `status-message`) to align files with business logic boundaries.
- Removed the obsolete `scripts/ui-utils.js` stub after completing the UI-module migration to avoid redundant files.
- Moved per-file JSHint ES-version directives into centralized lint config (`.jslintrc` and `.jshintrc`) and removed inline `/* jshint esversion: 11 */` headers.
- Removed stale `./scripts/ui-utils.js` from the Service Worker precache list to keep offline assets in sync with the current script graph.
- Renamed extracted base64 attachment images from `image_N.ext` to `YYYYMMDD-HHmmSS_N.ext` (shared conversion timestamp plus sequential index).

### Documentation (0.0.2)

- Reorganized `README.md` into a clear, maintainable English guide aligned with current app behavior and constraints.
- Added synchronized bilingual documentation via `README_zh_tw.md`, including language switch links and matching section structure.
- Updated project-structure sections in both `README.md` and `README_zh_tw.md` to remove the deleted `scripts/ui-utils.js` entry.
- Updated both README files with spreadsheet support details (`xlsx`, `ods`, Google Sheets) and added a public Google Sheets demo link.

## 0.0.1

### Added (0.0.1)

- Created the "Office to Obsidian" frontend conversion tool.
- Added drag-and-drop and file-picker upload support for `docx`, `pptx`, `pdf`, `odt`, and `odp`.
- Added document-to-Markdown conversion with live Markdown preview.
- Added attachment image extraction from `docx`, `pptx`, `odt`, and `odp`, with an Obsidian-friendly `attachments` folder structure.
- Added ZIP packaging for converted Markdown and attachment images.
- Added PDF.js integration for PDF text extraction.
- Added PWA setup with manifest, icons, theme color, and Service Worker caching for basic installable/offline behavior.
- Added baseline Playwright end-to-end tests for page load, title, drop zone, and file input.

### Changed (0.0.1)

- Split page styles and application logic into `styles/` and `scripts/` to reduce `index.html` complexity and improve maintainability.
- Updated page title and UI copy to clearly highlight supported Office, PDF, and OpenDocument formats.
