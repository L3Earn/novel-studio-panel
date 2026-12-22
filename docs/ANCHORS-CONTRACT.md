# Selection menu + AI story anchors — shared contract (v1)

> 状态：历史记录（功能已实现）。当前契约、扩展点与测试说明以 [DEVELOPMENT.md](DEVELOPMENT.md)、[DECISIONS.md](DECISIONS.md) 和 [PROGRESS.md](PROGRESS.md) 为准。

Three agents work in parallel; edit only your scope.

## Feature

When the author selects text in the Writing panel, show a compact floating action menu near the selection with Novel-Studio-specific actions:
- **Quote to chat** — insert the selected text into a bound Chat panel's composer (existing behavior, relocated to this menu).
- **Add anchor** — ask the Host to parse the passage into structured "story coordinates" via the Host model route, save the result as an anchor in the project, and show it in an Anchors panel.

An anchor represents a marked passage with story coordinates:
- id, sceneId, text, createdAt
- summary (one sentence)
- characters: string[]
- location: string
- storyTime: string
- plotFunction: string (e.g. setup, turning point, climax, resolution, transition)
- emotion: string
- tags: string[]
- status: 'pending' | 'ready' | 'failed'
- error?: string

## Data model (`src/core.ts`) — Agent A scope

New file `.novel/anchors.json` in the project, an array of anchors. Functions (all with withProjectLock):
- `listAnchors(dir) => Anchor[]`
- `addAnchor(dir, anchor: Omit<Anchor,'id'|'createdAt'>) => { anchor, project }` — assign id `a-001`, `a-002`, ...; createdAt ISO; keep bounded to 500 anchors.
- `updateAnchor(dir, id, patch: Partial<Anchor>) => { anchor, project }`
- `deleteAnchor(dir, id) => { project }`

Add `Anchor` and `AnchorPatch` interfaces. `projectView` does NOT need to embed anchors; the UI loads them via a separate RPC.

## Host (`src/host.ts`) — Agent A scope

RPC endpoints:
- `anchor/list` `{path}` → `{ anchors: Anchor[] }`
- `anchor/add` `{path, sceneId, text}` → `{ anchor, project }` — call the LLM to parse coordinates, then core addAnchor. If the model route is unavailable or parsing fails, still create the anchor with `status:'failed'`, `error: message`, empty coordinates (never block the author).
- `anchor/update` `{path, id, patch}` → `{ anchor, project }`
- `anchor/delete` `{path, id}` → `{ project }`

LLM parsing:
- inject `['tools','connection','llm','agentDefaultModel']` (optional services via `ctx.get`).
- Use `ctx.get('agentDefaultModel').currentSelection()` for provider/model; `ctx.get('llm')` for `resolveCallConfig` + `stream` (copy the safe pattern from dsh-causalloop's host.ts in the profile).
- Ask the model to return ONLY strict JSON with keys: summary, characters, location, storyTime, plotFunction, emotion, tags. Parse defensively: extract the first `{...}` block, JSON.parse in try/catch, coerce arrays/strings, cap lengths.
- `purpose: 'novel-anchor'`, bounded maxTokens (e.g. 800), no tools.

Agent tool:
- `novel_read` gains `what: 'anchors'` → return the anchor list.
- `novel_update` gains `anchor.delete` action with `anchorId`.

## Client store (`src/store.ts`) — Agent B scope

Extend `StudioState` with `anchors: Anchor[]`, `anchorBusy: boolean`. Export `Anchor` type (mirror core shape; define locally to avoid cross-layer import).
Actions:
- `loadAnchors()` — RPC `anchor/list` for current project.
- `addAnchor(sceneId, text)` — set anchorBusy, RPC `anchor/add`, on success prepend anchor and clear selection; on failure set notice.
- `updateAnchor(id, patch)`, `deleteAnchor(id)` — RPC and state update.
- `clearSelection()` already exists; addAnchor clears selection after success.
- New tr keys: `addAnchorFailed`, `anchorAdded`, `anchorBusy`.

## UI (`src/client.tsx` + `src/styles.css`) — Agent C scope

Do not edit store/core/host.

Editor selection menu:
- Track the textarea's selection with `onMouseUp`/`onKeyUp` and a `selectionRect` from `event.currentTarget.getBoundingClientRect()` plus `selectionStart/End` — a simple floating menu anchored near the textarea (fixed position clamped to viewport) is fine; no need for exact caret geometry.
- Show the menu only when `state.selection?.sceneId === sceneId` and text is non-empty.
- Menu buttons: **Quote to chat** (calls the injected `quoteIntoSession` using the first available chat panel session — the host injects a new `quoteToChat(text)` callback) and **Add anchor** (calls `studio.actions.addAnchor(sceneId, selection.text)`), with a busy state.
- Hide the menu on blur/scroll/scene change; clicking a menu button must not lose the selection before the action runs.

New **Anchors panel** kind `anchors`:
- Register into `novel.panel` keyed slot with label "锚点"/"Anchors". Include it in BUILTIN_KINDS and in layout preset? No — keep presets as-is; users add it via "Add panel".
- Shows the anchor list for the current project (from `state.anchors`) with: scene id, short text excerpt, coordinates (summary, characters, location, storyTime, plotFunction, emotion, tags), status badge. Buttons: jump to scene (`selectScene`), delete.
- On mount, call `studio.actions.loadAnchors()`. On `state.anchors` change by other panels, just render.
- Locale keys in zh/en for all labels and the new menu.

CSS: floating selection menu and anchors list using only `--dsw-alias-*` tokens; compact, consistent with existing panels.

## Verification
Lead builds, runs unit tests, installs bundle, adds e2e coverage for: selection menu appears, quote-to-chat, add-anchor creates an anchor with coordinates, anchors panel shows it and can jump/delete. Run full suite in real browser.
