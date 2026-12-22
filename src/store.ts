/**
 * Client-side workbench store: project view, scene drafts, and panel layout.
 * The Host owns the files; this store is a derived cache and polls its revision.
 */
import {
  addPanel as addPanelToLayout,
  defaultLayout,
  findPanel,
  presetLayout,
  firstPanelId,
  listPanels,
  movePanel as movePanelInLayout,
  removePanel as removePanelFromLayout,
  setActivePanel,
  setPanelParams as setPanelParamsInLayout,
  setRatio,
  splitPanel as splitPanelInLayout,
  validateLayout,
  type DropZone,
  type LayoutPreset,
  type LayoutState,
  type PanelInstance,
} from './layout.ts'
import { BINDER_ROOT_ID } from './binder.ts'
import { DEFAULT_AI_CONFIG, normalizeAiConfig, type AiConfig } from './ai-config.ts'
import { findCompanionParagraphs, type CompanionComment } from './companion.ts'
import {
  emptyProjectUsage,
  normalizeProjectUsage,
  type ProjectUsage,
} from './usage.ts'

export type RpcCall = (endpoint: string, payload: unknown) => Promise<any>
export type Translate = (key: string, vars?: Record<string, string>) => string
export type OutlineFilter = 'all' | 'draft' | 'writing' | 'done'

export interface SceneView {
  id: string
  title: string
  file: string
  summary?: string
  status?: string
  pov?: string
  characters?: string[]
  targetWords?: number
  words: number
  exists: boolean
  revision: string
}

export interface OutlineChapterView {
  id: string
  title: string
  summary?: string
  status?: string
  targetWords?: number
  words: number
  sceneCount: number
  scenes: SceneView[]
}

export interface OutlineVolumeView {
  id: string
  title: string
  summary?: string
  status?: string
  chapters: OutlineChapterView[]
}

export interface ProjectView {
  path: string
  title: string
  meta: { title: string; author?: string; language?: string; description?: string }
  outline: { schema: number; volumes: OutlineVolumeView[] }
  totalWords: number
  sceneCount: number
  revision: string
}

export interface DraftState {
  text: string
  baseRevision: string
  dirty: boolean
  saving: boolean
  error: string | null
  conflict: boolean
}

/**
 * A marked passage with story coordinates. Mirrors the core Anchor shape and is
 * defined locally so the client store never imports from the Host layer.
 */
export interface Anchor {
  id: string
  sceneId: string
  text: string
  createdAt: string
  summary: string
  characters: string[]
  location: string
  storyTime: string
  plotFunction: string
  emotion: string
  tags: string[]
  status: 'pending' | 'ready' | 'failed'
  error?: string
}

export interface StudioState {
  project: ProjectView | null
  loading: boolean
  error: string | null
  notice: string | null
  activeSceneId: string | null
  selection: { sceneId: string; text: string } | null
  anchors: Anchor[]
  anchorBusy: boolean
  companionComments: CompanionComment[]
  companionBusy: boolean
  /** Workbench AI token usage persisted by the Host for this project. */
  usage: ProjectUsage
  layout: LayoutState
  aiConfig: AiConfig
  drafts: Record<string, DraftState>
  knownProjects: Array<{ path: string; title: string }>
  chatSessionIds: string[]
  recentProjects: Array<{ path: string; title: string }>
  autoOpenAttempted: boolean
  pollError: string | null
  outlineSearch: string
  outlineFilter: OutlineFilter
  collapsed: string[]
}

export interface StudioActions {
  getState: () => StudioState
  subscribe: (listener: () => void) => () => void
  actions: {
    openProject: (path: string) => Promise<void>
    createProject: (path: string, title?: string) => Promise<void>
    createChatSession: (sessionId: string) => Promise<void>
    autoOpen: () => Promise<void>
    probeWorkspaces: (paths: string[]) => Promise<void>
    refresh: () => Promise<void>
    selectScene: (sceneId: string) => Promise<void>
    loadDraft: (sceneId: string) => Promise<void>
    updateDraft: (sceneId: string, text: string) => void
    saveScene: (sceneId: string) => Promise<void>
    saveAllDirty: () => Promise<void>
    reloadScene: (sceneId: string) => Promise<void>
    updateSceneMeta: (sceneId: string, patch: Record<string, unknown>) => Promise<void>
    addScene: (chapterId: string, title?: string) => Promise<void>
    addChapter: (volumeId: string, title?: string) => Promise<void>
    addVolume: (title?: string) => Promise<void>
    updateVolume: (volumeId: string, patch: Record<string, unknown>) => Promise<void>
    moveVolume: (volumeId: string, direction: 'up' | 'down') => Promise<void>
    deleteVolume: (volumeId: string) => Promise<void>
    updateChapter: (chapterId: string, patch: Record<string, unknown>) => Promise<void>
    moveChapter: (chapterId: string, direction: 'up' | 'down') => Promise<void>
    deleteChapter: (chapterId: string) => Promise<void>
    moveScene: (sceneId: string, direction: 'up' | 'down') => Promise<void>
    deleteScene: (sceneId: string) => Promise<void>
    setSelection: (sceneId: string, text: string) => void
    clearSelection: () => void
    loadAnchors: () => Promise<void>
    addAnchor: (sceneId: string, text: string) => Promise<void>
    updateAnchor: (id: string, patch: Partial<Anchor>) => Promise<void>
    deleteAnchor: (id: string) => Promise<void>
    setActivePanel: (panelId: string | null) => void
    splitPanel: (panelId: string, dir: 'row' | 'column', kind: string, params?: Record<string, unknown>) => void
    addPanel: (kind: string, params?: Record<string, unknown>) => void
    removePanel: (panelId: string) => void
    movePanel: (dragId: string, targetId: string, zone: DropZone) => void
    setRatio: (splitId: string, ratio: number) => void
    setPanelParams: (panelId: string, params: Record<string, unknown>) => void
    applyPreset: (kind: LayoutPreset) => void
    setCompanionMode: (enabled: boolean) => Promise<void>
    setNotice: (notice: string | null) => void
    setOutlineSearch: (value: string) => void
    setOutlineFilter: (value: OutlineFilter) => void
    toggleBinderCollapsed: (id: string) => void
    setBinderCollapsed: (ids: string[]) => void
    loadAiConfig: () => Promise<{ config: AiConfig; defaults: AiConfig } | null>
    saveAiConfig: (config: AiConfig) => Promise<boolean>
    completeAiPrompt: (field: string, instruction: string) => Promise<string | null>
    runSelectionAction: (actionId: string, text: string, before: string, after: string) => Promise<string | null>
    armCompanion: (sceneId: string, text: string) => void
    checkCompanion: (sceneId: string, text: string) => void
    loadCompanionComments: () => Promise<void>
    deleteCompanionComment: (id: string) => Promise<void>
    loadUsage: () => Promise<void>
    dismissError: () => void
  }
}

const LAST_PROJECT_KEY = 'dsh.novel-panel.lastProject.v1'
const LAYOUT_PREFIX = 'dsh.novel-panel.layout.v1.'
const COMPANION_PREV_PREFIX = 'dsh.novel-panel.companionPrevLayout.v1.'
const RECENT_KEY = 'dsh.novel-panel.recent.v1'
const BINDER_PREFIX = 'dsh.novel-panel.binder.v1.'

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

function layoutKey(projectPath: string): string {
  return LAYOUT_PREFIX + encodeURIComponent(projectPath)
}

function loadLayout(projectPath: string): LayoutState | null {
  const store = storage()
  if (!store) return null
  try {
    const raw = store.getItem(layoutKey(projectPath))
    if (!raw) return null
    return validateLayout(JSON.parse(raw))
  } catch {
    return null
  }
}

function persistLayout(projectPath: string, layout: LayoutState): void {
  const store = storage()
  if (!store) return
  try {
    store.setItem(layoutKey(projectPath), JSON.stringify(layout))
  } catch {
    // Storage may be unavailable or full; the layout still works in memory.
  }
}

function companionPrevKey(projectPath: string): string {
  return COMPANION_PREV_PREFIX + encodeURIComponent(projectPath)
}

function loadCompanionPrevLayout(projectPath: string): LayoutState | null {
  const store = storage()
  if (!store) return null
  try {
    const raw = store.getItem(companionPrevKey(projectPath))
    if (!raw) return null
    return validateLayout(JSON.parse(raw))
  } catch {
    return null
  }
}

function persistCompanionPrevLayout(projectPath: string, layout: LayoutState): void {
  const store = storage()
  if (!store) return
  try {
    store.setItem(companionPrevKey(projectPath), JSON.stringify(layout))
  } catch {
    // Storage may be unavailable or full; toggling still works in memory.
  }
}

function clearCompanionPrevLayout(projectPath: string): void {
  const store = storage()
  if (!store) return
  try {
    store.removeItem(companionPrevKey(projectPath))
  } catch {
    // ignore
  }
}

function binderKey(projectPath: string): string {
  return BINDER_PREFIX + encodeURIComponent(projectPath)
}

function loadBinderCollapsed(projectPath: string): string[] {
  const store = storage()
  if (!store) return []
  try {
    const raw = store.getItem(binderKey(projectPath))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function persistBinderCollapsed(projectPath: string, ids: string[]): void {
  const store = storage()
  if (!store) return
  try {
    store.setItem(binderKey(projectPath), JSON.stringify(ids))
  } catch {
    // Storage may be unavailable or full; collapse state still works in memory.
  }
}

function rememberProject(projectPath: string): void {
  try {
    storage()?.setItem(LAST_PROJECT_KEY, projectPath)
  } catch {
    // ignore
  }
}

function lastProject(): string | null {
  try {
    return storage()?.getItem(LAST_PROJECT_KEY) ?? null
  } catch {
    return null
  }
}

function loadRecent(): Array<{ path: string; title: string }> {
  try {
    const raw = storage()?.getItem(RECENT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is { path: string; title: string } =>
        typeof item === 'object' && item !== null && typeof item.path === 'string')
      .map(item => ({ path: item.path, title: typeof item.title === 'string' ? item.title : item.path }))
      .slice(0, 8)
  } catch {
    return []
  }
}

function saveRecent(list: Array<{ path: string; title: string }>): void {
  try {
    storage()?.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8)))
  } catch {
    // ignore
  }
}

export function flatScenes(project: ProjectView | null): SceneView[] {
  if (!project) return []
  return project.outline.volumes.flatMap(volume => volume.chapters.flatMap(chapter => chapter.scenes))
}

/** Ancestor binder ids (root, volume, chapter) that must stay expanded to show a scene. */
function binderPathForScene(project: ProjectView, sceneId: string): string[] {
  for (const volume of project.outline.volumes) {
    for (const chapter of volume.chapters) {
      if (chapter.scenes.some(scene => scene.id === sceneId)) {
        return [BINDER_ROOT_ID, volume.id, chapter.id]
      }
    }
  }
  return []
}

function binderPathForChapter(project: ProjectView, chapterId: string): string[] {
  for (const volume of project.outline.volumes) {
    if (volume.chapters.some(chapter => chapter.id === chapterId)) {
      return [BINDER_ROOT_ID, volume.id, chapterId]
    }
  }
  return []
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function errorCode(error: unknown): string {
  return typeof (error as { code?: unknown })?.code === 'string' ? String((error as { code: string }).code) : ''
}

export function createStudioStore(rpc: RpcCall, tr: Translate): StudioActions {
  let state: StudioState = {
    project: null,
    loading: false,
    error: null,
    notice: null,
    activeSceneId: null,
    selection: null,
    anchors: [],
    anchorBusy: false,
    companionComments: [],
    companionBusy: false,
    usage: emptyProjectUsage(),
    layout: defaultLayout(),
    aiConfig: DEFAULT_AI_CONFIG,
    drafts: {},
    knownProjects: [],
    chatSessionIds: [],
    recentProjects: loadRecent(),
    autoOpenAttempted: false,
    pollError: null,
    outlineSearch: '',
    outlineFilter: 'all',
    collapsed: [],
  }
  const listeners = new Set<() => void>()
  const saveTimers = new Map<string, ReturnType<typeof setTimeout>>()
  let pollFailures = 0
  const companionBaseline = new Map<string, Set<string>>()
  const companionSeen = new Set<string>()
  const companionQueue: Array<{ sceneId: string; paragraph: string; before: string; after: string; actionId: string }> = []
  let companionProcessing = false

  const get = (): StudioState => state
  const set = (patch: Partial<StudioState>): void => {
    state = { ...state, ...patch }
    for (const listener of listeners) listener()
  }
  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }

  async function call(endpoint: string, payload: unknown): Promise<any> {
    const result = await rpc(endpoint, payload)
    if (!result || result.ok !== true) {
      const error = new Error(result?.error?.message ?? `novel RPC failed: ${endpoint}`) as Error & { code?: string; details?: unknown }
      error.code = result?.error?.code
      error.details = result?.error?.details
      throw error
    }
    return result.value
  }

  function commitLayout(next: LayoutState): void {
    set({ layout: next })
    if (state.project) persistLayout(state.project.path, next)
  }

  function cancelSaveTimer(sceneId: string): void {
    const timer = saveTimers.get(sceneId)
    if (timer !== undefined) {
      clearTimeout(timer)
      saveTimers.delete(sceneId)
    }
  }

  function cancelAllSaveTimers(): void {
    for (const sceneId of [...saveTimers.keys()]) cancelSaveTimer(sceneId)
  }

  function scheduleSave(sceneId: string): void {
    cancelSaveTimer(sceneId)
    saveTimers.set(sceneId, setTimeout(() => {
      saveTimers.delete(sceneId)
      void saveScene(sceneId)
    }, 900))
  }

  async function loadDraftFor(projectPath: string, sceneId: string): Promise<void> {
    try {
      const scene = await call('scene/read', { path: projectPath, sceneId })
      if (state.project?.path !== projectPath) return
      const existing = state.drafts[sceneId]
      if (existing?.dirty) return
      set({
        drafts: {
          ...state.drafts,
          [sceneId]: {
            text: scene.text,
            baseRevision: scene.revision,
            dirty: false,
            saving: false,
            error: null,
            conflict: false,
          },
        },
      })
    } catch (error) {
      set({ notice: tr('loadSceneFailed', { error: errorMessage(error) }) })
    }
  }

  async function openProject(path: string): Promise<void> {
    if (state.project) {
      await saveAllDirty()
      const unsaved = Object.values(state.drafts).some(draft => draft.dirty || draft.saving)
      if (unsaved) {
        set({ notice: tr('unsavedSwitch') })
        return
      }
    }
    cancelAllSaveTimers()
    companionBaseline.clear()
    companionSeen.clear()
    companionQueue.length = 0
    set({ loading: true, error: null, notice: null })
    try {
      const project: ProjectView = await call('project/open', { path })
      const scenes = flatScenes(project)
      const previousActive = state.activeSceneId
      const activeSceneId = scenes.find(scene => scene.id === previousActive)?.id ?? scenes[0]?.id ?? null
      const layout = loadLayout(project.path) ?? defaultLayout()
      set({
        project,
        loading: false,
        error: null,
        notice: null,
        layout,
        aiConfig: DEFAULT_AI_CONFIG,
        companionComments: [],
        companionBusy: false,
        usage: emptyProjectUsage(),
        collapsed: loadBinderCollapsed(project.path),
        activeSceneId,
        selection: null,
        drafts: {},
      })
      try {
        const configValue = await call('aiConfig/read', { path: project.path })
        if (state.project?.path === project.path) set({ aiConfig: normalizeAiConfig(configValue?.config) })
      } catch {
        // Keep the built-in defaults when the project AI config cannot be read.
      }
      try {
        const commentsValue = await call('companion/list', { path: project.path })
        if (state.project?.path === project.path) {
          set({ companionComments: Array.isArray(commentsValue?.comments) ? commentsValue.comments as CompanionComment[] : [] })
        }
      } catch {
        // Companion comments are ancillary; keep the empty list.
      }
      await loadUsage()
      rememberProject(project.path)
      const recent = [{ path: project.path, title: project.title }, ...state.recentProjects.filter(item => item.path !== project.path)].slice(0, 8)
      saveRecent(recent)
      set({ recentProjects: recent })
      void loadChatSessions(project.path)
      if (activeSceneId) await loadDraftFor(project.path, activeSceneId)
    } catch (error) {
      set({ loading: false, error: errorMessage(error) })
    }
  }

  async function autoOpen(): Promise<void> {
    if (state.autoOpenAttempted) return
    set({ autoOpenAttempted: true })
    if (state.project) return
    const last = lastProject()
    if (last) await openProject(last)
  }

  async function createProject(path: string, title?: string): Promise<void> {
    set({ loading: true, error: null, notice: null })
    try {
      const probe = await call('project/probe', { path })
      if (probe?.novel === true) {
        await openProject(path)
        set({ notice: tr('existingProject') })
        return
      }
      const project: ProjectView = await call('project/create', { path, title })
      await openProject(project.path)
    } catch (error) {
      set({ loading: false, error: errorMessage(error) })
    }
  }

  async function probeWorkspaces(paths: string[]): Promise<void> {
    const results = await Promise.all(paths.map(async (candidate) => {
      try {
        const value = await call('project/probe', { path: candidate })
        return value?.novel === true ? { path: String(value.path), title: String(value.title ?? candidate) } : null
      } catch {
        return null
      }
    }))
    set({ knownProjects: results.filter((item): item is { path: string; title: string } => item !== null) })
  }

  async function loadChatSessions(path: string): Promise<void> {
    try {
      const value = await call('chat/list', { path })
      const ids = Array.isArray(value?.sessions)
        ? value.sessions.map((record: { sessionId?: string }) => String(record.sessionId ?? '')).filter(Boolean)
        : []
      if (state.project?.path === path) set({ chatSessionIds: ids })
    } catch {
      // The registry is ancillary; an empty list keeps the UI usable.
    }
  }

  async function createChatSession(sessionId: string): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const value = await call('chat/add', { path: project.path, sessionId })
      const ids = Array.isArray(value?.sessions)
        ? value.sessions.map((record: { sessionId?: string }) => String(record.sessionId ?? '')).filter(Boolean)
        : []
      set({ chatSessionIds: ids })
    } catch (error) {
      set({ notice: tr('chatRegisterFailed', { error: errorMessage(error) }) })
    }
  }

  async function refresh(): Promise<void> {
    const project = state.project
    if (!project || state.loading) return
    try {
      const { revision } = await call('project/revision', { path: project.path })
      if (state.project?.path !== project.path) return
      pollFailures = 0
      if (state.pollError !== null) set({ pollError: null })
      if (revision === project.revision) return
      const next: ProjectView = await call('project/open', { path: project.path })
      if (state.project?.path !== project.path) return
      const scenes = flatScenes(next)
      for (const scene of scenes) {
        const draft = state.drafts[scene.id]
        if (!draft || draft.saving) continue
        if (draft.dirty) {
          if (scene.revision !== draft.baseRevision && !draft.conflict) {
            const latest = state.drafts[scene.id]
            if (latest && latest.dirty && !latest.saving && !latest.conflict) {
              set({
                drafts: {
                  ...state.drafts,
                  [scene.id]: {
                    ...latest,
                    conflict: true,
                    error: tr('conflictMessage'),
                  },
                },
              })
            }
          }
          continue
        }
        if (draft.baseRevision === scene.revision) continue
        try {
          const fresh = await call('scene/read', { path: next.path, sceneId: scene.id })
          const latest = state.drafts[scene.id]
          if (!latest || latest.dirty || latest.saving) continue
          set({
            drafts: {
              ...state.drafts,
              [scene.id]: {
                ...latest,
                text: fresh.text,
                baseRevision: fresh.revision,
                dirty: false,
                error: null,
                conflict: false,
              },
            }
          })
        } catch {
          // A deleted file is reflected by the project view; keep the draft until the user acts.
        }
      }
      if (state.project?.path !== project.path) return
      const currentScenes = flatScenes(next)
      let activeSceneId = state.activeSceneId
      if (!activeSceneId || !currentScenes.some(scene => scene.id === activeSceneId)) {
        activeSceneId = currentScenes[0]?.id ?? null
      }
      set({ project: next, activeSceneId })
      if (activeSceneId && !state.drafts[activeSceneId]) await loadDraftFor(next.path, activeSceneId)
    } catch (error) {
      pollFailures += 1
      if (pollFailures >= 3 && state.pollError === null) {
        set({ pollError: tr('pollFailed', { error: errorMessage(error) }) })
      }
    }
  }

  async function selectScene(sceneId: string): Promise<void> {
    const project = state.project
    if (!project) return
    const exists = flatScenes(project).some(scene => scene.id === sceneId)
    if (!exists) return
    const previous = state.activeSceneId
    if (previous && previous !== sceneId) await flushScene(previous)
    if (state.project?.path !== project.path) return
    revealBinderPath(binderPathForScene(project, sceneId))
    set({
      activeSceneId: sceneId,
      ...(state.selection && state.selection.sceneId !== sceneId ? { selection: null } : {}),
    })
    if (!state.drafts[sceneId]) await loadDraftFor(project.path, sceneId)
  }

  async function loadDraft(sceneId: string): Promise<void> {
    const project = state.project
    if (!project) return
    await loadDraftFor(project.path, sceneId)
  }

  function updateDraft(sceneId: string, text: string): void {
    const draft = state.drafts[sceneId]
    if (!draft) return
    set({
      drafts: {
        ...state.drafts,
        [sceneId]: { ...draft, text, dirty: true, error: draft.conflict ? draft.error : null },
      },
    })
    if (!draft.conflict) scheduleSave(sceneId)
  }

  async function flushScene(sceneId: string | null): Promise<void> {
    if (!sceneId) return
    const draft = state.drafts[sceneId]
    if (!draft || !draft.dirty || draft.saving || draft.conflict || draft.error !== null) return
    cancelSaveTimer(sceneId)
    await saveScene(sceneId)
  }

  async function saveAllDirty(): Promise<void> {
    const ids = Object.keys(state.drafts).filter((id) => {
      const draft = state.drafts[id]
      return Boolean(draft && draft.dirty && !draft.saving && !draft.conflict && draft.error === null)
    })
    for (const id of ids) await saveScene(id)
  }

  async function saveScene(sceneId: string): Promise<void> {
    const project = state.project
    const draft = state.drafts[sceneId]
    if (!project || !draft || draft.saving) return
    if (draft.conflict) return
    if (!draft.dirty && draft.error === null) return
    cancelSaveTimer(sceneId)
    set({
      drafts: {
        ...state.drafts,
        [sceneId]: { ...draft, saving: true },
      },
    })
    const textToSave = draft.text
    let result: { revision: string }
    try {
      result = await call('scene/write', {
        path: project.path,
        sceneId,
        text: textToSave,
        baseRevision: draft.baseRevision,
      })
    } catch (error) {
      const current = state.drafts[sceneId] ?? draft
      const conflict = errorCode(error) === 'novel/conflict'
      set({
        drafts: {
          ...state.drafts,
          [sceneId]: {
            ...current,
            saving: false,
            conflict,
            error: conflict ? tr('conflictMessage') : errorMessage(error),
          },
        },
      })
      return
    }
    const current = state.drafts[sceneId] ?? draft
    const latestText = current.text
    set({
      drafts: {
        ...state.drafts,
        [sceneId]: {
          ...current,
          baseRevision: result.revision,
          dirty: latestText !== textToSave,
          saving: false,
          error: null,
          conflict: false,
        },
      },
      notice: null,
    })
    if (latestText !== textToSave) scheduleSave(sceneId)
    try {
      // Refresh the project view (word counts, revision) without resetting the layout.
      const next: ProjectView = await call('project/open', { path: project.path })
      if (state.project?.path === project.path) set({ project: next })
    } catch {
      // The write succeeded; a refresh failure must not be reported as a save failure.
    }
  }

  async function reloadScene(sceneId: string): Promise<void> {
    const project = state.project
    if (!project) return
    const draft = state.drafts[sceneId]
    if (draft?.saving) return
    try {
      const fresh = await call('scene/read', { path: project.path, sceneId })
      set({
        drafts: {
          ...state.drafts,
          [sceneId]: {
            text: fresh.text,
            baseRevision: fresh.revision,
            dirty: false,
            saving: false,
            error: null,
            conflict: false,
          },
        },
      })
    } catch (error) {
      set({ notice: tr('reloadFailed', { error: errorMessage(error) }) })
    }
  }

  async function updateSceneMeta(sceneId: string, patch: Record<string, unknown>): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const next: ProjectView = await call('outline/updateScene', { path: project.path, sceneId, patch })
      if (state.project?.path === project.path) set({ project: next })
    } catch (error) {
      set({ notice: tr('updateSceneFailed', { error: errorMessage(error) }) })
    }
  }

  async function addScene(chapterId: string, title?: string): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const result = await call('outline/addScene', { path: project.path, chapterId, title })
      const next: ProjectView = result.project
      set({ project: next, activeSceneId: result.sceneId, drafts: { ...state.drafts } })
      revealBinderPath(binderPathForChapter(next, chapterId))
      await loadDraftFor(next.path, result.sceneId)
    } catch (error) {
      set({ notice: tr('addSceneFailed', { error: errorMessage(error) }) })
    }
  }

  async function addChapter(volumeId: string, title?: string): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const result = await call('outline/addChapter', { path: project.path, volumeId, title })
      if (state.project?.path === project.path) {
        set({ project: result.project })
        revealBinderPath([BINDER_ROOT_ID, volumeId])
      }
    } catch (error) {
      set({ notice: tr('addChapterFailed', { error: errorMessage(error) }) })
    }
  }

  async function updateChapter(chapterId: string, patch: Record<string, unknown>): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const next: ProjectView = await call('outline/updateChapter', { path: project.path, chapterId, patch })
      if (state.project?.path === project.path) set({ project: next })
    } catch (error) {
      set({ notice: tr('updateChapterFailed', { error: errorMessage(error) }) })
    }
  }

  async function moveChapter(chapterId: string, direction: 'up' | 'down'): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const next: ProjectView = await call('outline/moveChapter', { path: project.path, chapterId, direction })
      if (state.project?.path === project.path) set({ project: next })
    } catch (error) {
      set({ notice: tr('moveChapterFailed', { error: errorMessage(error) }) })
    }
  }

  async function deleteChapter(chapterId: string): Promise<void> {
    const project = state.project
    if (!project) return
    // Choose the first scene outside the deleted chapter as the next active scene.
    const remaining = flatScenes(project).filter(scene => {
      for (const volume of project.outline.volumes) {
        for (const chapter of volume.chapters) {
          if (chapter.id === chapterId) return !chapter.scenes.some(candidate => candidate.id === scene.id)
        }
      }
      return true
    })
    const fallback = remaining[0]?.id ?? null
    try {
      const next: ProjectView = await call('outline/deleteChapter', { path: project.path, chapterId })
      if (state.project?.path !== project.path) return
      const deletedIds = new Set(
        project.outline.volumes.flatMap(volume =>
          volume.chapters.find(chapter => chapter.id === chapterId)?.scenes.map(scene => scene.id) ?? []),
      )
      const drafts = { ...state.drafts }
      for (const id of deletedIds) {
        delete drafts[id]
        cancelSaveTimer(id)
      }
      const activeSceneId = deletedIds.has(state.activeSceneId ?? '') ? fallback : state.activeSceneId
      set({ project: next, drafts, activeSceneId })
      if (activeSceneId && !drafts[activeSceneId]) await loadDraftFor(project.path, activeSceneId)
    } catch (error) {
      set({ notice: tr('deleteChapterFailed', { error: errorMessage(error) }) })
    }
  }

  async function moveScene(sceneId: string, direction: 'up' | 'down'): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const next: ProjectView = await call('outline/moveScene', { path: project.path, sceneId, direction })
      if (state.project?.path === project.path) set({ project: next })
    } catch (error) {
      set({ notice: tr('moveSceneFailed', { error: errorMessage(error) }) })
    }
  }

  async function deleteScene(sceneId: string): Promise<void> {
    const project = state.project
    if (!project) return
    const scenes = flatScenes(project)
    const index = scenes.findIndex(scene => scene.id === sceneId)
    const fallback = scenes[index + 1] ?? scenes[index - 1] ?? null
    try {
      const next: ProjectView = await call('outline/deleteScene', { path: project.path, sceneId })
      if (state.project?.path !== project.path) return
      const drafts = { ...state.drafts }
      delete drafts[sceneId]
      cancelSaveTimer(sceneId)
      const activeSceneId = state.activeSceneId === sceneId ? fallback?.id ?? null : state.activeSceneId
      set({ project: next, drafts, activeSceneId })
      if (activeSceneId && !drafts[activeSceneId]) await loadDraftFor(project.path, activeSceneId)
    } catch (error) {
      set({ notice: tr('deleteSceneFailed', { error: errorMessage(error) }) })
    }
  }

  async function addVolume(title?: string): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const result = await call('outline/addVolume', { path: project.path, title })
      const next: ProjectView = result.project
      if (state.project?.path === project.path) {
        set({ project: next })
        revealBinderPath([BINDER_ROOT_ID])
      }
    } catch (error) {
      set({ notice: tr('addVolumeFailed', { error: errorMessage(error) }) })
    }
  }

  async function updateVolume(volumeId: string, patch: Record<string, unknown>): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const next: ProjectView = await call('outline/updateVolume', { path: project.path, volumeId, patch })
      if (state.project?.path === project.path) set({ project: next })
    } catch (error) {
      set({ notice: tr('updateVolumeFailed', { error: errorMessage(error) }) })
    }
  }

  async function moveVolume(volumeId: string, direction: 'up' | 'down'): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const next: ProjectView = await call('outline/moveVolume', { path: project.path, volumeId, direction })
      if (state.project?.path === project.path) set({ project: next })
    } catch (error) {
      set({ notice: tr('moveVolumeFailed', { error: errorMessage(error) }) })
    }
  }

  async function deleteVolume(volumeId: string): Promise<void> {
    const project = state.project
    if (!project) return
    // A volume owns chapters and scenes; reconcile drafts and the active scene with the removal.
    const deletedIds = new Set(
      project.outline.volumes
        .find(volume => volume.id === volumeId)?.chapters.flatMap(chapter => chapter.scenes.map(scene => scene.id)) ?? [],
    )
    const fallback = flatScenes(project).find(scene => !deletedIds.has(scene.id))?.id ?? null
    try {
      const next: ProjectView = await call('outline/deleteVolume', { path: project.path, volumeId })
      if (state.project?.path !== project.path) return
      const drafts = { ...state.drafts }
      for (const id of deletedIds) {
        delete drafts[id]
        cancelSaveTimer(id)
      }
      const activeSceneId = deletedIds.has(state.activeSceneId ?? '') ? fallback : state.activeSceneId
      set({ project: next, drafts, activeSceneId })
      if (activeSceneId && !drafts[activeSceneId]) await loadDraftFor(project.path, activeSceneId)
    } catch (error) {
      set({ notice: tr('deleteVolumeFailed', { error: errorMessage(error) }) })
    }
  }

  function setSelection(sceneId: string, text: string): void {
    const trimmed = text.trim()
    if (trimmed === '') {
      if (state.selection !== null) set({ selection: null })
      return
    }
    if (state.selection?.sceneId === sceneId && state.selection.text === trimmed) return
    set({ selection: { sceneId, text: trimmed } })
  }

  function clearSelection(): void {
    if (state.selection !== null) set({ selection: null })
  }

  async function loadAnchors(): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const value = await call('anchor/list', { path: project.path })
      if (state.project?.path !== project.path) return
      set({ anchors: Array.isArray(value?.anchors) ? value.anchors as Anchor[] : [] })
    } catch {
      // Anchors are ancillary; an empty list keeps the panel usable.
    }
  }

  async function addAnchor(sceneId: string, text: string): Promise<void> {
    const project = state.project
    if (!project || state.anchorBusy) return
    set({ anchorBusy: true })
    try {
      const result = await call('anchor/add', { path: project.path, sceneId, text })
      void loadUsage()
      if (state.project?.path === project.path) {
        const anchor = result?.anchor as Anchor | undefined
        set({
          anchors: anchor ? [anchor, ...state.anchors] : state.anchors,
          ...(result?.project ? { project: result.project as ProjectView } : {}),
          notice: tr('anchorAdded'),
        })
        clearSelection()
      }
    } catch (error) {
      set({ notice: tr('addAnchorFailed', { error: errorMessage(error) }) })
    } finally {
      set({ anchorBusy: false })
    }
  }

  async function updateAnchor(id: string, patch: Partial<Anchor>): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const result = await call('anchor/update', { path: project.path, id, patch })
      if (state.project?.path !== project.path) return
      const updated = result?.anchor as Anchor | undefined
      set({
        anchors: state.anchors.map(anchor =>
          anchor.id === id ? (updated ?? { ...anchor, ...patch }) : anchor),
        ...(result?.project ? { project: result.project as ProjectView } : {}),
      })
    } catch (error) {
      set({ notice: tr('updateAnchorFailed', { error: errorMessage(error) }) })
    }
  }

  async function deleteAnchor(id: string): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const result = await call('anchor/delete', { path: project.path, id })
      if (state.project?.path !== project.path) return
      set({
        anchors: state.anchors.filter(anchor => anchor.id !== id),
        ...(result?.project ? { project: result.project as ProjectView } : {}),
      })
    } catch (error) {
      set({ notice: tr('deleteAnchorFailed', { error: errorMessage(error) }) })
    }
  }

  function setActivePanelId(panelId: string | null): void {
    const next = setActivePanel(state.layout, panelId)
    if (next !== state.layout) commitLayout(next)
  }

  function splitPanel(panelId: string, dir: 'row' | 'column', kind: string, params: Record<string, unknown> = {}): void {
    commitLayout(splitPanelInLayout(state.layout, panelId, dir, kind, params))
  }

  function addPanel(kind: string, params: Record<string, unknown> = {}): void {
    commitLayout(addPanelToLayout(state.layout, kind, params))
  }

  function removePanel(panelId: string): void {
    const next = removePanelFromLayout(state.layout, panelId)
    if (next !== state.layout) commitLayout(next)
  }

  function movePanel(dragId: string, targetId: string, zone: DropZone): void {
    const next = movePanelInLayout(state.layout, dragId, targetId, zone)
    if (next !== state.layout) commitLayout(next)
  }

  function setSplitRatio(splitId: string, ratio: number): void {
    const next = setRatio(state.layout, splitId, ratio)
    if (next !== state.layout) commitLayout(next)
  }

  function setPanelParams(panelId: string, params: Record<string, unknown>): void {
    const next = setPanelParamsInLayout(state.layout, panelId, params)
    if (next !== state.layout) commitLayout(next)
  }

  function applyPreset(kind: LayoutPreset): void {
    commitLayout(presetLayout(kind))
  }

  /** Standalone live-companion mode switch: toggles the layout and the companion.enabled config. */
  async function setCompanionMode(enabled: boolean): Promise<void> {
    const project = state.project
    if (!project) return
    const hasCompanion = listPanels(state.layout.root).some(panel => panel.kind === 'companion')
    if (enabled) {
      if (!hasCompanion) {
        persistCompanionPrevLayout(project.path, state.layout)
        commitLayout(presetLayout('companion'))
      }
      if (!state.aiConfig.companion.enabled) {
        await saveAiConfig(normalizeAiConfig({ companion: { enabled: true } }, state.aiConfig))
      }
      return
    }
    if (hasCompanion) {
      const previous = loadCompanionPrevLayout(project.path)
      if (previous) {
        commitLayout(previous)
      } else {
        let layout = state.layout
        for (const panel of listPanels(layout.root).filter(candidate => candidate.kind === 'companion')) {
          layout = removePanelFromLayout(layout, panel.id)
        }
        commitLayout(layout)
      }
      clearCompanionPrevLayout(project.path)
    }
    if (state.aiConfig.companion.enabled) {
      await saveAiConfig(normalizeAiConfig({ companion: { enabled: false } }, state.aiConfig))
    }
  }

  function setNotice(notice: string | null): void {
    set({ notice })
  }

  function setOutlineSearch(value: string): void {
    if (state.outlineSearch === value) return
    set({ outlineSearch: value })
  }

  function setOutlineFilter(value: OutlineFilter): void {
    if (state.outlineFilter === value) return
    set({ outlineFilter: value })
  }

  function commitBinderCollapsed(ids: string[]): void {
    set({ collapsed: ids })
    if (state.project) persistBinderCollapsed(state.project.path, ids)
  }

  function toggleBinderCollapsed(id: string): void {
    const collapsed = state.collapsed
    commitBinderCollapsed(collapsed.includes(id) ? collapsed.filter(item => item !== id) : [...collapsed, id])
  }

  function setBinderCollapsed(ids: string[]): void {
    commitBinderCollapsed([...new Set(ids)])
  }

  async function loadAiConfig(): Promise<{ config: AiConfig; defaults: AiConfig } | null> {
    const project = state.project
    if (!project) return null
    try {
      const value = await call('aiConfig/read', { path: project.path })
      const config = normalizeAiConfig(value?.config)
      const defaults = normalizeAiConfig(value?.defaults)
      if (state.project?.path === project.path) set({ aiConfig: config })
      return { config, defaults }
    } catch (error) {
      set({ notice: tr('loadAiConfigFailed', { error: errorMessage(error) }) })
      return null
    }
  }

  async function saveAiConfig(config: AiConfig): Promise<boolean> {
    const project = state.project
    if (!project) return false
    try {
      const value = await call('aiConfig/update', { path: project.path, config })
      if (state.project?.path === project.path && value?.config) set({ aiConfig: normalizeAiConfig(value.config) })
      return true
    } catch (error) {
      set({ notice: tr('saveAiConfigFailed', { error: errorMessage(error) }) })
      return false
    }
  }

  async function completeAiPrompt(field: string, instruction: string): Promise<string | null> {
    const project = state.project
    if (!project) return null
    try {
      const value = await call('aiConfig/complete', { path: project.path, field, instruction })
      void loadUsage()
      return typeof value?.text === 'string' ? value.text : null
    } catch (error) {
      set({ notice: tr('completeAiPromptFailed', { error: errorMessage(error) }) })
      return null
    }
  }

  async function runSelectionAction(actionId: string, text: string, before: string, after: string): Promise<string | null> {
    const project = state.project
    if (!project) return null
    try {
      const value = await call('selection/run', { path: project.path, actionId, text, before, after })
      void loadUsage()
      return typeof value?.text === 'string' ? value.text : null
    } catch (error) {
      set({ notice: tr('selectionRunFailed', { error: errorMessage(error) }) })
      return null
    }
  }

  /** Remember the paragraphs already present when companion mode becomes active for a scene. */
  function armCompanion(sceneId: string, text: string): void {
    const config = state.aiConfig.companion
    const paragraphs = findCompanionParagraphs(text, { minChars: config.minChars, minLines: config.minLines })
    companionBaseline.set(sceneId, new Set(paragraphs.map(paragraph => paragraph.key)))
  }

  /** Queue background commentary for newly completed paragraphs that meet the thresholds. */
  function checkCompanion(sceneId: string, text: string): void {
    const project = state.project
    if (!project) return
    const config = state.aiConfig.companion
    if (!config.enabled) return
    if (!listPanels(state.layout.root).some(panel => panel.kind === 'companion')) return
    const actions = config.actions.filter(action => action.enabled)
    if (actions.length === 0) return
    const paragraphs = findCompanionParagraphs(text, { minChars: config.minChars, minLines: config.minLines })
    if (paragraphs.length === 0) return
    const baseline = companionBaseline.get(sceneId) ?? new Set<string>()
    let queued = false
    for (const paragraph of paragraphs) {
      if (baseline.has(paragraph.key)) continue
      baseline.add(paragraph.key)
      for (const action of actions) {
        const seenKey = `${sceneId}:${action.id}:${paragraph.key}`
        if (companionSeen.has(seenKey)) continue
        if (state.companionComments.some(comment =>
          comment.sceneId === sceneId && comment.actionId === action.id && comment.paragraph === paragraph.text)) {
          companionSeen.add(seenKey)
          continue
        }
        companionSeen.add(seenKey)
        companionQueue.push({
          sceneId,
          paragraph: paragraph.text,
          before: text.slice(Math.max(0, paragraph.start - 2000), paragraph.start),
          after: text.slice(paragraph.end, paragraph.end + 2000),
          actionId: action.id,
        })
        queued = true
      }
    }
    companionBaseline.set(sceneId, baseline)
    if (queued) void processCompanionQueue()
  }

  async function processCompanionQueue(): Promise<void> {
    if (companionProcessing) return
    companionProcessing = true
    if (!state.companionBusy) set({ companionBusy: true })
    try {
      while (companionQueue.length > 0) {
        const item = companionQueue.shift()!
        const project = state.project
        if (!project) break
        try {
          const value = await call('companion/run', {
            path: project.path,
            sceneId: item.sceneId,
            actionId: item.actionId,
            paragraph: item.paragraph,
            before: item.before,
            after: item.after,
          })
          if (state.project?.path !== project.path) continue
          const comment = value?.comment as CompanionComment | undefined
          if (comment) set({ companionComments: [comment, ...state.companionComments].slice(0, 300) })
          void loadUsage()
        } catch (error) {
          if (state.project?.path === project.path) {
            set({ notice: tr('companionRunFailed', { error: errorMessage(error) }) })
          }
        }
      }
    } finally {
      companionProcessing = false
      if (state.companionBusy) set({ companionBusy: false })
    }
  }

  async function loadCompanionComments(): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const value = await call('companion/list', { path: project.path })
      if (state.project?.path !== project.path) return
      set({ companionComments: Array.isArray(value?.comments) ? value.comments as CompanionComment[] : [] })
    } catch {
      // Companion comments are ancillary; keep the current list.
    }
  }

  async function deleteCompanionComment(id: string): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      await call('companion/delete', { path: project.path, id })
      if (state.project?.path !== project.path) return
      set({ companionComments: state.companionComments.filter(comment => comment.id !== id) })
    } catch (error) {
      set({ notice: tr('deleteCompanionFailed', { error: errorMessage(error) }) })
    }
  }

  /** Refresh the project's persisted workbench token usage. */
  async function loadUsage(): Promise<void> {
    const project = state.project
    if (!project) return
    try {
      const value = await call('usage/read', { path: project.path })
      if (state.project?.path !== project.path) return
      set({ usage: normalizeProjectUsage(value?.usage) })
    } catch {
      // Usage statistics are ancillary; keep the current totals.
    }
  }

  /** Remove the given folder ids from the collapsed set so newly added/selected nodes stay visible. */
  function revealBinderPath(ids: string[]): void {
    if (ids.length === 0) return
    const next = state.collapsed.filter(id => !ids.includes(id))
    if (next.length !== state.collapsed.length) commitBinderCollapsed(next)
  }

  function dismissError(): void {
    set({ error: null })
  }

  return {
    getState: get,
    subscribe,
    actions: {
      openProject,
      createProject,
      createChatSession,
      autoOpen,
      probeWorkspaces,
      refresh,
      selectScene,
      loadDraft,
      updateDraft,
      saveScene,
      saveAllDirty,
      reloadScene,
      updateSceneMeta,
      addScene,
      addChapter,
      addVolume,
      updateVolume,
      moveVolume,
      deleteVolume,
      updateChapter,
      moveChapter,
      deleteChapter,
      moveScene,
      deleteScene,
      setSelection,
      clearSelection,
      loadAnchors,
      addAnchor,
      updateAnchor,
      deleteAnchor,
      setActivePanel: setActivePanelId,
      splitPanel,
      addPanel,
      removePanel,
      movePanel,
      setRatio: setSplitRatio,
      setPanelParams,
      applyPreset,
      setCompanionMode,
      setNotice,
      setOutlineSearch,
      setOutlineFilter,
      toggleBinderCollapsed,
      setBinderCollapsed,
      loadAiConfig,
      saveAiConfig,
      completeAiPrompt,
      runSelectionAction,
      armCompanion,
      checkCompanion,
      loadCompanionComments,
      deleteCompanionComment,
      loadUsage,
      dismissError,
    },
  }
}

export function findChatPanel(layout: LayoutState): PanelInstance | null {
  return listPanels(layout.root).find(panel => panel.kind === 'chat') ?? null
}

export function sceneForPanel(layout: LayoutState, panelId: string): string | null {
  const panel = findPanel(layout.root, panelId)
  if (!panel) return null
  return typeof panel.params.sceneId === 'string' ? panel.params.sceneId : null
}

export function firstPanel(layout: LayoutState): PanelInstance | null {
  const id = firstPanelId(layout.root)
  if (!id) return null
  return findPanel(layout.root, id)
}
