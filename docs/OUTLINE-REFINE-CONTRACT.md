# Outline refinement — shared API contract (v1)

> 状态：历史记录（功能已实现）。当前契约、扩展点与测试说明以 [DEVELOPMENT.md](DEVELOPMENT.md)、[DECISIONS.md](DECISIONS.md) 和 [PROGRESS.md](PROGRESS.md) 为准。

All three agents work from this exact contract. Files are split by layer; do not edit files outside your scope.

## Data model (`src/core.ts`)

Add to `OutlineScene` (deep scene fields):
- `conflict?: string` — the central conflict of the scene
- `hook?: string` — the hook / cliffhanger
- `foreshadowing?: string` — planted seeds / foreshadowing
- `notes?: string` — free-form notes

`ScenePatch` already covers title/summary/status/pov/characters/targetWords; extend it with the four new fields above.

Add to `OutlineVolume`:
- `status?: string` — draft/writing/done
- `summary?: string` already exists

New core functions (all `withProjectLock`, return `ProjectView` unless noted):
- `addVolume(dir, title?) => { volumeId, project }` — append a volume, default title `第 N 卷`
- `updateVolume(dir, volumeId, patch: { title?, summary?, status? }) => ProjectView`
- `moveVolume(dir, volumeId, direction: 'up' | 'down') => ProjectView`
- `deleteVolume(dir, volumeId) => ProjectView` — remove volume and all chapters/scenes + prose files beneath it

`normalizeOutline` must preserve the new volume fields (status) and scene fields (conflict/hook/foreshadowing/notes).
`projectView` already derives `words`/`sceneCount` per chapter; keep it.

## Host (`src/host.ts`) — Agent A scope

RPC endpoints (append to the switch):
- `outline/addVolume` payload `{path, title?}` → `{volumeId, project}`
- `outline/updateVolume` payload `{path, volumeId, patch}` → `ProjectView`
- `outline/moveVolume` payload `{path, volumeId, direction}` → `ProjectView`
- `outline/deleteVolume` payload `{path, volumeId}` → `ProjectView`

Agent tool `novel_update`: add actions `volume.add`, `volume.update`, `volume.move`, `volume.delete` with params `volumeId`, `volumeTitle`, `patch`, `direction`. Keep `novel_read` unchanged (project/outline already returns the full tree).

## Client store (`src/store.ts`) — Agent B scope

Extend `StudioState` with view state:
- `outlineSearch: string`
- `outlineFilter: 'all' | 'draft' | 'writing' | 'done'`
- `collapsed: { volumes: string[]; chapters: string[] }`

Actions to add:
- `addVolume(title?)`, `updateVolume(volumeId, patch)`, `moveVolume(volumeId, direction)`, `deleteVolume(volumeId)`
- `setOutlineSearch(value)`, `setOutlineFilter(value)`, `toggleVolumeCollapsed(id)`, `toggleChapterCollapsed(id)`
- `updateSceneMeta` stays as `Record<string, unknown>` (already generic); pass new scene fields through.

All new actions call the corresponding RPC endpoints and update `state.project` on success; failures go to `notice` via `tr()` with new keys: `addVolumeFailed`, `updateVolumeFailed`, `moveVolumeFailed`, `deleteVolumeFailed`.

## UI (`src/client.tsx` + `src/styles.css`) — Agent C scope

Read `studio.actions` from store; do not modify store/core/host.

Volume row: show `status` dot (reuse `.np-status-dot`), word count, chapter count; add controls:
- `＋` button → `addChapter(volume.id)` (existing)
- `⋯` menu → rename (inline like chapter), add chapter, move up/down, delete (with confirmation like chapter delete)
- collapse/expand toggle (chevron) using `collapsed.volumes`

Chapter row: add collapse/expand toggle using `collapsed.chapters`; keep existing menu (rename/add scene/edit details/move/delete).

Scene row: add `⋯` menu (already exists) → `编辑信息` / `Edit details` opens a dialog with all fields: title, status, pov, characters (comma-separated), targetWords, summary, conflict, hook, foreshadowing, notes. Save via `updateSceneMeta`.

Outline toolbar (above the volume list): a search input (`setOutlineSearch`) and a status filter select (`setOutlineFilter`). Filtering is client-side on scene title/summary/pov/characters and on chapter/volume titles; when filtering, hide scenes/chapters/volumes with no matches, and auto-expand collapsed nodes that contain matches (do not mutate `collapsed`).

Word distribution: a small bar under the toolbar showing total words and per-status word counts (draft/writing/done), computed from `project.outline.volumes[].chapters[].scenes[].words` and `status`.

Add locale keys in both `zh` and `en` for all new labels (scene details fields, volume actions, search/filter, distribution).

CSS: reuse existing tokens/classes; add only classes needed for the toolbar, distribution bar, and collapse chevrons.

## Verification
After all three agents finish, the lead builds, runs unit tests, installs the bundle, and runs the full e2e suite in a real browser. Add e2e coverage for: volume CRUD, scene detail editing, search/filter/collapse, word distribution.
