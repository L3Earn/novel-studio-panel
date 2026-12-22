# Changelog

## 1.1.0 — 2026-12-22

### Changed

- Added a project-level AI configuration center inside Novel Studio (top-bar "AI config" button, not the global Settings): prompts and parameters are stored in `.novel/ai-config.json`.
- The chat assistant (novel-studio preset) now reads its persona, extra instructions and project-context injection toggle/max lines from the project AI config on every prompt assembly; the static persona row was removed from `cordis.patch.yml`.
- Project structure context is now actually injected (registered as required) and can be disabled or bounded from the AI config center.
- Anchor parsing now reads its system prompt, user prompt template (`{{passage}}`), max tokens, passage limit and optional provider/model override from the project AI config.
- Outline panel is now a Scrivener-style binder tree: one-line rows (chevron, folder/file icon, title, status dot), indentation for project → volume → chapter → scene, right-click context menu, hover add/more buttons, and keyboard navigation (arrows, Home/End, Enter/Space, F2, ContextMenu).
- Removed card-style metadata (word counts, summaries, chapter progress, word distribution) from the outline tree; total words remain in the top bar and details stay in the Edit details dialog.
- Collapse state is now a per-project node-id list persisted in `dsh.novel-panel.binder.v1.<project path>`; adding or selecting a node expands its ancestors, and search/filter auto-expands matches.
- Toolbar adds Expand all / Collapse all buttons; folder rows expose a hover "+" action for new child items.

### Added

- `src/binder.ts` pure binder tree logic with unit tests (`tests/binder.test.ts`).
- `aiConfig/read` and `aiConfig/update` Host RPC endpoints, plus `src/ai-config.ts` shared config model with unit tests (`tests/ai-config.test.ts`, `tests/preset.test.ts`).
- AI-assisted prompt completion in the AI config center: each prompt field (chat system prompt, extra instructions / writing style, anchor system prompt, anchor user prompt template) has an "AI complete" button that expands a rough author instruction into a full prompt via the new `aiConfig/complete` RPC; completion can be undone before saving, and anchor fields automatically keep the `{{passage}}` placeholder and strict JSON output contract.
- Configurable selection menu in the AI config center ("Writing panel · selection menu"): toggle the built-in Quote to chat / Add anchor actions and manage custom AI actions (add, delete, reorder, enable/disable, rename, edit prompt with AI completion, choose replace-selection or append-after-selection). Default actions: continue (append), polish, style rewrite.
- New `selection/run` Host RPC runs a configured selection action against the selected passage with surrounding context and returns the transformed text; the Writing panel applies it to the draft (replace or append) and keeps the normal autosave flow.
- Live companion mode: a new `companion` panel ("Live notes") and `companion` layout preset ("Live notes mode": outline | editor | live notes). Completed paragraphs that meet the configured thresholds (default 30 characters or about 3 estimated lines, 1200 ms pause) are analyzed asynchronously in the sidebar with default Comment and Organize actions; results never modify the manuscript, never steal focus, and do not block typing. Only paragraphs completed after the mode is armed are analyzed.
- The AI config center adds a "Live comments (companion mode)" section: enable toggle, minimum characters, minimum estimated lines, pause before trigger, and customizable comment actions (add/delete/reorder/enable/rename, edit prompt with AI completion).
- New Host RPCs `companion/run`, `companion/list` and `companion/delete`; comments persist in `.novel/companion.json` (up to 300). New `src/companion.ts` paragraph detection logic with unit tests.
- Live notes is now toggled by a standalone top-bar button ("实时伴写" / "Live notes"): one click switches to the live notes layout and enables companion mode, clicking again restores the previous layout and disables it; the previous layout is remembered in `dsh.novel-panel.companionPrevLayout.v1.<project path>`. The duplicate layout-dropdown entry was removed.
- The AI config center now has tabs (Assistant / Selection menu / Live notes / Anchors) so sections can be switched in one click instead of scrolling through one long dialog; form edits are kept when switching tabs.
- Added a gear button right after the top-bar live notes toggle that opens the AI config center directly on the Live notes tab; the main AI config button still opens the Assistant tab.
- Writing panel footer now shows the selected word count while text is selected, a live typing-speed indicator (words per minute over the last 60 seconds, decaying when idle), and the current scene word count.
- Live companion mode adds three role actions — 吐槽 (roast), 捧哏 (foil) and 古灵精怪的逗哏 (quirky jester) — for five default actions in total (Comment, Organize, Roast, Foil, Quirky Jester).
- Live companion mode adds an analysis mode setting: **Brief mode** (default) gives a short, light reaction to the current paragraph only; **Deep mode** also sends whole-work context (work description, outline, volume/chapter/scene summaries, story anchors) for deeper reflection, connections and review. The companion panel header shows the current mode. Existing project configs are migrated once to config version 2, appending the new role actions; custom action lists saved with version 2 are left untouched.
- The writing panel now shows the project's cumulative token usage and cache hit rate at its top-left ("Total N tokens · Cache P%"), with a tooltip breaking down uncached input, cache read/write, output, chat assistant and writing assistant. The total combines the project's registered chat sessions (DSH `tokenUsage` projections) with the workbench's own model calls (live notes, AI prompt completion, selection actions, anchor parsing).
- Workbench model call usage is recorded by the Host from each provider `usage` chunk and persisted per feature in `.novel/ai-usage.json` (`companion` / `selection` / `completion` / `anchor`); new `usage/read` RPC; missing or corrupt usage files read as zeros. New `src/usage.ts` pure helpers with unit tests (`tests/usage.test.ts`).
- README now includes screenshots of the main features (workbench, live companion, AI config center, selection menu and anchors) under `docs/screenshots/`.
- Added a static GitHub Pages landing page at <https://l3earn.github.io/novel-studio-panel/> (`docs/index.html`, `docs/assets/site.css`, `docs/assets/site.js`, `.nojekyll`) with feature grid, screenshot lightbox, install instructions and documentation links.

### Unchanged

- `novel.yml` / `outline.yml` formats, existing RPC endpoints, agent tools, the `novel-studio` preset id and existing project data files remain compatible; new RPC endpoints and `.novel/` files are additive.

### Fixed

- The client now normalizes AI config returned by the Host with `normalizeAiConfig`, so a running Host that returns an older config shape (for example without the new `selection` section) falls back to defaults instead of crashing the Writing panel and the AI config dialog.

## 1.0.0 — 2026-12-21

First public, market-ready release.

### Changed

- Renamed the package from the local-only `@local/dsh-novel-panel` to the publishable `dsh-novel-panel` and removed `private: true`.
- Declared the supported DSH range in `engines.dsh` (`^0.3.0-rc.2`, verified on DSH 0.3.0-rc.2).
- Made optional Host services (`llm`, `agentDefaultModel`, `workingDirectory`) and the Client directory picker (`uiWorkspace`) optional at load time, so the bundle stays pluggable in profiles that do not provide them.
- Added MIT license, package keywords, `./package.json` export, `CHANGELOG.md`, market readiness checks, and release instructions.
- Added `npm run verify:market` to validate the manifest, compatibility range, exported resources, patch rows and packed file list.
- Fixed fresh-boot activation: the `/novel` RPC channel now registers inside `ctx.inject(['connection', 'webServer'])`, so the plugin loads even when its row activates before the WebServer is mounted.
 - Added the development guide (`AGENTS.md`, `docs/DEVELOPMENT.md`, `docs/DECISIONS.md`) with skeleton-change rules and the documentation update contract.

### Unchanged

- The novel workbench UI, project file format (`novel.yml`, `outline.yml`, `manuscript/*.md`, `.novel/`), RPC channel `/novel`, agent tools `novel_read` / `novel_update`, and the `novel-studio` agent preset.
- Project data stays in your own directories and is not removed when the plugin is uninstalled or upgraded.

## 0.2.0 — 2026-12-21

- Volume CRUD, deep scene fields, outline search/filter, selection menu, AI story anchors, anchor panel and dedicated novel chat sessions.

## 0.1.0 — 2026-12-20

- Initial local bundle: host operation layer and tools, splittable three-panel workbench, outline, editor, chat.
