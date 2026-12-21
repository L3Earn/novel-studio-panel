/**
 * Client half of the Novel Panel bundle: a global main panel with a recursive
 * split layout and extensible panel kinds registered into `novel.panel`.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import css from './styles.css'
import {
  findPanel,
  listPanels,
  type DropZone,
  type LayoutNode,
  type PanelInstance,
  type SplitNode,
} from './layout.ts'
import {
  createStudioStore,
  flatScenes,
  type StudioActions,
  type StudioState,
} from './store.ts'

const PANEL_ID = 'novel'
const NS = 'novelPanel'

const zh = {
  panel: '小说工作台',
  open: '打开小说工作台',
  editor: '写作',
  outline: '大纲',
  chat: '对话',
  chooseProject: '选择项目…',
  openProject: '打开项目…',
  newProject: '新建项目…',
  openTitle: '打开小说项目',
  newTitle: '新建小说项目',
  projectPath: '项目目录',
  projectPathHint: '例如 ~/novels/我的小说',
  bookTitle: '书名（可选）',
  cancel: '取消',
  openAction: '打开',
  createAction: '创建',
  recentProjects: '最近项目',
  workspaceProjects: '工作区里的项目',
  noRecent: '还没有最近项目',
  addPanel: '添加面板',
  resetLayout: '重置布局',
  close: '关闭',
  words: '字',
  scenes: '场景',
  loading: '加载中…',
  emptyTitle: '开始写你的小说',
  emptyHint: '选择一个本地目录作为项目。文件保存在你的电脑上，可直接用其他编辑器打开。',
  needPath: '请先输入项目目录路径。',
  existingProject: '该目录已是一个小说项目，已直接打开。',
  addScene: '新建场景',
  newScene: '新场景',
  noProject: '还没有打开项目。',
  noScene: '在左侧大纲里选择一个场景开始写作。',
  noScenes: '还没有场景',
  saved: '已保存',
  unsaved: '未保存',
  saving: '保存中…',
  conflict: '有冲突',
  reload: '重新加载',
  save: '保存',
  quote: '引用',
  clearQuote: '清除引用',
  quoteFailed: '无法把选区插入对话输入框。',
  status: '状态',
  draft: '草稿',
  writing: '写作中',
  done: '完成',
  chooseSession: '选择会话…',
  newChat: '新建对话',
  creating: '创建中…',
  chatEmpty: '选择一个会话，或新建一个对话。',
  chatEmptyDedicated: '选择一个小说对话，或新建一个。这里的会话使用小说工作台专属助手，不会与普通对话混在一起。',
  connecting: '正在连接会话…',
  sessionUnavailable: '会话不可用：',
  dragPanel: '拖动面板',
  splitRight: '向右分割',
  splitDown: '向下分割',
  closePanel: '关闭面板',
  unknownPanel: '这个面板类型尚未注册。',
  more: '更多',
  rename: '重命名',
  moveUp: '上移',
  moveDown: '下移',
  delete: '删除',
  addChapter: '新建章节',
  chapterTitle: '章节标题',
  sceneTitle: '场景标题',
  confirmDeleteTitle: '删除场景',
  confirmDeleteBody: '将删除场景「{title}」及其正文文件，无法恢复。',
  loadSceneFailed: '读取场景失败：{error}',
  unsavedSwitch: '有未保存的场景修改，请先解决保存问题再切换项目。',
  conflictMessage: '场景已在外部被修改；请重新加载后再保存。',
  reloadFailed: '重新加载失败：{error}',
  updateSceneFailed: '更新场景信息失败：{error}',
  addSceneFailed: '新建场景失败：{error}',
  addChapterFailed: '新建章节失败：{error}',
  updateChapterFailed: '更新章节失败：{error}',
  moveSceneFailed: '移动场景失败：{error}',
  deleteSceneFailed: '删除场景失败：{error}',
  pollFailed: '无法读取项目：{error}',
  unnamed: '未命名',
  browse: '浏览…',
  layout: '布局',
  layoutDefault: '默认三栏',
  layoutFocus: '专注写作',
  layoutOutline: '大纲 + 写作',
  layoutWriteChat: '写作 + 对话',
  writePlaceholder: '开始写作…',
  chapterDetails: '章节信息',
  summary: '摘要',
  summaryPlaceholder: '这一章讲了什么…',
  targetWords: '目标字数',
  targetWordsPlaceholder: '例如 3000',
  chapterProgress: '进度',
  chapterStatus: '章节状态',
  deleteChapterTitle: '删除章节',
  deleteChapterBody: '将删除章节「{title}」及其下所有场景和正文文件，无法恢复。',
  moveChapterFailed: '移动章节失败：{error}',
  deleteChapterFailed: '删除章节失败：{error}',
  chatRegisterFailed: '登记小说对话失败：{error}',
  editDetails: '编辑信息',
  wordsUnit: '字',
  addVolume: '新建卷',
  volumeTitle: '卷标题',
  chapters: '章节',
  deleteVolumeTitle: '删除卷',
  deleteVolumeBody: '将删除卷「{title}」及其下所有章节、场景和正文文件，无法恢复。',
  addVolumeFailed: '新建卷失败：{error}',
  updateVolumeFailed: '更新卷失败：{error}',
  moveVolumeFailed: '移动卷失败：{error}',
  deleteVolumeFailed: '删除卷失败：{error}',
  sceneDetails: '场景信息',
  sceneStatus: '场景状态',
  sceneConflict: '核心冲突',
  hook: '悬念钩子',
  foreshadowing: '伏笔',
  notes: '备注',
  pov: '视角',
  characters: '人物',
  charactersPlaceholder: '例如 张三, 李四',
  search: '搜索',
  searchPlaceholder: '搜索大纲…',
  statusFilter: '状态筛选',
  filterAll: '全部状态',
  totalWords: '总字数',
  wordDistribution: '字数分布',
  collapse: '折叠',
  expand: '展开',
  selectionQuote: '引用到对话',
  selectionAddAnchor: '添加锚点',
  anchorBusy: '解析中…',
  addAnchorFailed: '添加锚点失败：{error}',
  anchorAdded: '锚点已添加。',
  updateAnchorFailed: '更新锚点失败：{error}',
  deleteAnchorFailed: '删除锚点失败：{error}',
  anchors: '锚点',
  anchorEmpty: '还没有锚点。在写作面板选中文字后点「添加锚点」。',
  anchorSummary: '摘要',
  anchorCharacters: '人物',
  anchorLocation: '地点',
  anchorStoryTime: '时间',
  anchorPlotFunction: '情节作用',
  anchorEmotion: '情绪',
  anchorTags: '标签',
  anchorScene: '场景',
  anchorJump: '跳转到场景',
  anchorStatusPending: '处理中',
  anchorStatusReady: '就绪',
  anchorStatusFailed: '失败',
  deleteAnchorTitle: '删除锚点',
  deleteAnchorBody: '将删除该锚点，无法恢复。',
}

const en = {
  panel: 'Novel studio',
  open: 'Open the novel studio',
  editor: 'Writing',
  outline: 'Outline',
  chat: 'Chat',
  chooseProject: 'Choose project…',
  openProject: 'Open project…',
  newProject: 'New project…',
  openTitle: 'Open a novel project',
  newTitle: 'New novel project',
  projectPath: 'Project directory',
  projectPathHint: 'e.g. ~/novels/my-novel',
  bookTitle: 'Title (optional)',
  cancel: 'Cancel',
  openAction: 'Open',
  createAction: 'Create',
  recentProjects: 'Recent projects',
  workspaceProjects: 'Projects in workspaces',
  noRecent: 'No recent projects yet',
  addPanel: 'Add panel',
  resetLayout: 'Reset layout',
  close: 'Close',
  words: 'words',
  scenes: 'scenes',
  loading: 'Loading…',
  emptyTitle: 'Start your novel',
  emptyHint: 'Pick a local directory for your project. Files stay on your computer and open in any editor.',
  needPath: 'Enter a project directory path first.',
  existingProject: 'That directory is already a novel project; opened it.',
  addScene: 'New scene',
  newScene: 'New scene',
  noProject: 'No project is open.',
  noScene: 'Select a scene in the outline to start writing.',
  noScenes: 'No scenes yet',
  saved: 'Saved',
  unsaved: 'Unsaved',
  saving: 'Saving…',
  conflict: 'Conflict',
  reload: 'Reload',
  save: 'Save',
  quote: 'Quote',
  clearQuote: 'Clear quote',
  quoteFailed: 'Could not insert the selection into the chat composer.',
  status: 'Status',
  draft: 'Draft',
  writing: 'Writing',
  done: 'Done',
  chooseSession: 'Choose a session…',
  newChat: 'New chat',
  creating: 'Creating…',
  chatEmpty: 'Choose a session, or start a new chat.',
  chatEmptyDedicated: 'Choose a novel chat, or start a new one. Sessions here use the Novel Studio assistant and stay separate from your ordinary conversations.',
  connecting: 'Connecting to the session…',
  sessionUnavailable: 'Session unavailable: ',
  dragPanel: 'Drag panel',
  splitRight: 'Split right',
  splitDown: 'Split down',
  closePanel: 'Close panel',
  unknownPanel: 'This panel kind is not registered.',
  more: 'More',
  rename: 'Rename',
  moveUp: 'Move up',
  moveDown: 'Move down',
  delete: 'Delete',
  addChapter: 'New chapter',
  chapterTitle: 'Chapter title',
  sceneTitle: 'Scene title',
  confirmDeleteTitle: 'Delete scene',
  confirmDeleteBody: 'Deletes scene "{title}" and its prose file. This cannot be undone.',
  loadSceneFailed: 'Could not read the scene: {error}',
  unsavedSwitch: 'Some scenes have unsaved changes. Resolve the save problem before switching projects.',
  conflictMessage: 'The scene changed on disk. Reload it before saving.',
  reloadFailed: 'Reload failed: {error}',
  updateSceneFailed: 'Could not update the scene: {error}',
  addSceneFailed: 'Could not create the scene: {error}',
  addChapterFailed: 'Could not create the chapter: {error}',
  updateChapterFailed: 'Could not update the chapter: {error}',
  moveSceneFailed: 'Could not move the scene: {error}',
  deleteSceneFailed: 'Could not delete the scene: {error}',
  pollFailed: 'Could not read the project: {error}',
  unnamed: 'Untitled',
  browse: 'Browse…',
  layout: 'Layout',
  layoutDefault: 'Default layout',
  layoutFocus: 'Focus writing',
  layoutOutline: 'Outline + writing',
  layoutWriteChat: 'Writing + chat',
  writePlaceholder: 'Start writing…',
  chapterDetails: 'Chapter details',
  summary: 'Summary',
  summaryPlaceholder: 'What happens in this chapter…',
  targetWords: 'Target words',
  targetWordsPlaceholder: 'e.g. 3000',
  chapterProgress: 'Progress',
  chapterStatus: 'Chapter status',
  deleteChapterTitle: 'Delete chapter',
  deleteChapterBody: 'Deletes chapter "{title}" and all its scenes and prose files. This cannot be undone.',
  moveChapterFailed: 'Could not move the chapter: {error}',
  deleteChapterFailed: 'Could not delete the chapter: {error}',
  chatRegisterFailed: 'Could not register the novel chat: {error}',
  editDetails: 'Edit details',
  wordsUnit: 'words',
  addVolume: 'New volume',
  volumeTitle: 'Volume title',
  chapters: 'chapters',
  deleteVolumeTitle: 'Delete volume',
  deleteVolumeBody: 'Deletes volume "{title}" and all its chapters, scenes and prose files. This cannot be undone.',
  addVolumeFailed: 'Could not create the volume: {error}',
  updateVolumeFailed: 'Could not update the volume: {error}',
  moveVolumeFailed: 'Could not move the volume: {error}',
  deleteVolumeFailed: 'Could not delete the volume: {error}',
  sceneDetails: 'Scene details',
  sceneStatus: 'Scene status',
  sceneConflict: 'Central conflict',
  hook: 'Hook',
  foreshadowing: 'Foreshadowing',
  notes: 'Notes',
  pov: 'POV',
  characters: 'Characters',
  charactersPlaceholder: 'e.g. Alice, Bob',
  search: 'Search',
  searchPlaceholder: 'Search outline…',
  statusFilter: 'Filter by status',
  filterAll: 'All statuses',
  totalWords: 'Total words',
  wordDistribution: 'Word distribution',
  collapse: 'Collapse',
  expand: 'Expand',
  selectionQuote: 'Quote to chat',
  selectionAddAnchor: 'Add anchor',
  anchorBusy: 'Parsing…',
  addAnchorFailed: 'Could not add the anchor: {error}',
  anchorAdded: 'Anchor added.',
  updateAnchorFailed: 'Could not update the anchor: {error}',
  deleteAnchorFailed: 'Could not delete the anchor: {error}',
  anchors: 'Anchors',
  anchorEmpty: 'No anchors yet. Select text in the Writing panel and choose "Add anchor".',
  anchorSummary: 'Summary',
  anchorCharacters: 'Characters',
  anchorLocation: 'Location',
  anchorStoryTime: 'Story time',
  anchorPlotFunction: 'Plot function',
  anchorEmotion: 'Emotion',
  anchorTags: 'Tags',
  anchorScene: 'Scene',
  anchorJump: 'Jump to scene',
  anchorStatusPending: 'Pending',
  anchorStatusReady: 'Ready',
  anchorStatusFailed: 'Failed',
  deleteAnchorTitle: 'Delete anchor',
  deleteAnchorBody: 'This will delete the anchor. This cannot be undone.',
}

const BUILTIN_KINDS = ['editor', 'outline', 'chat', 'anchors'] as const

function useStudio(api: StudioActions): StudioState {
  return useSyncExternalStore(api.subscribe, api.getState, api.getState)
}

function countWords(text: string): number {
  const cjk = text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu)?.length ?? 0
  const latin = text
    .replace(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu, ' ')
    .match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length ?? 0
  return cjk + latin
}

function statusLabel(t: (key: string) => string, status?: string): string {
  return status === 'writing' ? t('writing') : status === 'done' ? t('done') : t('draft')
}

function NovelIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5c2.5-1 5.2-1 8 0v13c-2.8-1-5.5-1-8 0z" />
      <path d="M20 5.5c-2.5-1-5.2-1-8 0v13c2.8-1 5.5-1 8 0z" />
      <path d="M8 9h2M8 12h2M14 9h2M14 12h2" />
    </svg>
  )
}

function Icon({ name, size = 14 }: { name: string; size?: number }) {
  const paths: Record<string, any> = {
    more: <><circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    grip: <><circle cx="9" cy="6" r="1.3" fill="currentColor" stroke="none" /><circle cx="15" cy="6" r="1.3" fill="currentColor" stroke="none" /><circle cx="9" cy="12" r="1.3" fill="currentColor" stroke="none" /><circle cx="15" cy="12" r="1.3" fill="currentColor" stroke="none" /><circle cx="9" cy="18" r="1.3" fill="currentColor" stroke="none" /><circle cx="15" cy="18" r="1.3" fill="currentColor" stroke="none" /></>,
    splitRight: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16" /></>,
    splitDown: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 12h16" /></>,
    reset: <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5" />,
    book: <><path d="M4 5.5c2.5-1 5.2-1 8 0v13c-2.8-1-5.5-1-8 0z" /><path d="M20 5.5c-2.5-1-5.2-1-8 0v13c2.8-1 5.5-1 8 0z" /></>,
    chevron: <path d="M9 6l6 6-6 6" />,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

/** Modal dialog used by project actions and confirmations. */
function Dialog({ title, children, onClose, footer, t }: any) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="np-modal-mask"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}
    >
      <div className="np-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="np-modal-head">
          <h2>{title}</h2>
          <button type="button" className="np-icon-btn" aria-label={t('close')} onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="np-modal-body">{children}</div>
        {footer ? <div className="np-modal-foot">{footer}</div> : null}
      </div>
    </div>
  )
}

/** Editor panel: follows the active scene, autosaves, detects external changes. */
function EditorPanel({ studio, t, quoteToChat }: any) {
  const state = useStudio(studio)
  const project = state.project
  const sceneId = state.activeSceneId
  const scene = useMemo(() => {
    if (!project || !sceneId) return null
    for (const volume of project.outline.volumes) {
      for (const chapter of volume.chapters) {
        const match = chapter.scenes.find(candidate => candidate.id === sceneId)
        if (match) return match
      }
    }
    return null
  }, [project, sceneId])
  const draft = sceneId ? state.drafts[sceneId] : undefined
  const [title, setTitle] = useState(scene?.title ?? '')
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    setTitle(scene?.title ?? '')
  }, [scene?.id, scene?.title])

  useEffect(() => {
    if (sceneId && !draft) void studio.actions.loadDraft(sceneId)
  }, [sceneId, draft === undefined])

  // The floating action menu is transient: drop it on scene change or any scroll.
  useEffect(() => {
    setMenu(null)
  }, [sceneId])

  useEffect(() => {
    if (!menu) return
    const hide = () => setMenu(null)
    window.addEventListener('scroll', hide, true)
    return () => window.removeEventListener('scroll', hide, true)
  }, [menu])

  if (!project) return <div className="np-panel-message">{t('noProject')}</div>
  if (!sceneId || !scene) return <div className="np-panel-message">{t('noScene')}</div>
  if (!draft) return <div className="np-panel-message">{t('loading')}</div>

  const statusClass = draft.conflict ? 'is-conflict' : draft.dirty ? 'is-dirty' : ''
  const statusText = draft.saving ? t('saving') : draft.conflict ? t('conflict') : draft.dirty ? t('unsaved') : t('saved')

  // Track the textarea selection and place a compact, viewport-clamped menu near it.
  const syncSelection = (element: HTMLTextAreaElement, point?: { x: number; y: number }) => {
    const start = element.selectionStart
    const end = element.selectionEnd
    const selected = element.value.slice(start, end)
    if (selected.trim() === '') {
      studio.actions.clearSelection()
      setMenu(null)
      return
    }
    studio.actions.setSelection(sceneId, selected)
    const rect = element.getBoundingClientRect()
    const width = 168
    const height = 38
    const rawX = point?.x ?? rect.left + 12
    const rawY = point?.y ?? rect.top + 10
    const x = Math.min(Math.max(8, rawX), Math.max(8, window.innerWidth - width - 8))
    const y = Math.min(Math.max(8, rawY - height - 6), Math.max(8, window.innerHeight - height - 8))
    setMenu({ x, y })
  }

  const selection = state.selection
  const anchorBusy = Boolean((state as any).anchorBusy)
  const showSelectionMenu = Boolean(
    menu && selection && selection.sceneId === sceneId && selection.text.trim() !== '',
  )

  const commitTitle = () => {
    const next = title.trim()
    if (next !== '' && next !== scene.title) void studio.actions.updateSceneMeta(sceneId, { title: next })
    else setTitle(scene.title)
  }

  return (
    <div className="np-editor">
      <div className="np-editor-head">
        <input
          className="np-editor-title"
          value={title}
          aria-label={t('sceneTitle')}
          onChange={event => setTitle(event.target.value)}
          onBlur={commitTitle}
          onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur() } }}
        />
        <select
          className="np-status-select"
          aria-label={t('status')}
          value={scene.status ?? 'draft'}
          onChange={event => { void studio.actions.updateSceneMeta(sceneId, { status: event.target.value }) }}
        >
          <option value="draft">{t('draft')}</option>
          <option value="writing">{t('writing')}</option>
          <option value="done">{t('done')}</option>
        </select>
        <span className={`np-editor-status ${statusClass}`}>{statusText}</span>
        {draft.dirty && !draft.conflict && !draft.saving
          ? <button type="button" className="np-btn" onClick={() => { void studio.actions.saveScene(sceneId) }}>{t('save')}</button>
          : null}
        {draft.error || draft.conflict
          ? <button type="button" className="np-btn" onClick={() => { void studio.actions.reloadScene(sceneId) }}>{t('reload')}</button>
          : null}
      </div>
      {draft.error ? <div className="np-editor-error" role="alert">{draft.error}</div> : null}
      <textarea
        className="np-editor-text"
        value={draft.text}
        spellCheck={false}
        aria-label={t('editor')}
        placeholder={t('writePlaceholder')}
        onChange={event => studio.actions.updateDraft(sceneId, event.target.value)}
        onMouseUp={(event) => syncSelection(event.currentTarget, { x: event.clientX, y: event.clientY })}
        onKeyUp={(event) => syncSelection(event.currentTarget)}
        onSelect={(event) => syncSelection(event.currentTarget)}
        onBlur={() => setMenu(null)}
        onScroll={() => setMenu(null)}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
            event.preventDefault()
            void studio.actions.saveScene(sceneId)
          }
        }}
      />
      {showSelectionMenu ? (
        <div
          className="np-selection-menu"
          role="menu"
          style={{ left: menu?.x ?? 0, top: menu?.y ?? 0 }}
          onMouseDown={(event) => event.preventDefault()}
        >
          <button
            type="button"
            className="np-btn"
            role="menuitem"
            onClick={() => {
              const ok = quoteToChat?.(selection?.text ?? '')
              if (ok === false) studio.actions.setNotice(t('quoteFailed'))
              setMenu(null)
            }}
          >{t('selectionQuote')}</button>
          <button
            type="button"
            className="np-btn"
            role="menuitem"
            disabled={anchorBusy}
            onClick={() => {
              const text = selection?.text ?? ''
              setMenu(null)
              void (studio.actions as any).addAnchor(sceneId, text)
            }}
          >{anchorBusy ? t('anchorBusy') : t('selectionAddAnchor')}</button>
        </div>
      ) : null}
      <div className="np-editor-foot">
        <span>{countWords(draft.text)} {t('words')}</span>
      </div>
    </div>
  )
}

/** Anchors panel: story coordinates saved from selected passages. */
function AnchorsPanel({ studio, t }: any) {
  const state = useStudio(studio)
  const project = state.project
  const projectPath = project?.path
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  useEffect(() => {
    if (projectPath) void studio.actions.loadAnchors()
  }, [projectPath])

  if (!project) return <div className="np-panel-message">{t('noProject')}</div>

  const anchors: any[] = Array.isArray((state as any).anchors) ? (state as any).anchors : []

  const coord = (label: string, value: unknown) => {
    if (value === undefined || value === null) return null
    const shown = Array.isArray(value) ? value.join(', ') : String(value)
    if (shown.trim() === '') return null
    return (
      <span className="np-anchor-coord">
        <span className="np-anchor-coord-label">{label}</span>
        <span>{shown}</span>
      </span>
    )
  }

  const statusClass = (status?: string) =>
    status === 'ready' ? 'is-ready' : status === 'failed' ? 'is-failed' : 'is-pending'
  const statusText = (status?: string) =>
    status === 'ready' ? t('anchorStatusReady') : status === 'failed' ? t('anchorStatusFailed') : t('anchorStatusPending')

  return (
    <div className="np-anchors">
      {anchors.length === 0
        ? <div className="np-anchors-empty">{t('anchorEmpty')}</div>
        : (
          <div className="np-anchors-list">
            {anchors.map(anchor => (
              <article key={anchor.id} className="np-anchor">
                <div className="np-anchor-head">
                  <span className="np-anchor-scene" title={anchor.sceneId}>
                    {t('anchorScene')}: {anchor.sceneId}
                  </span>
                  <span className={`np-anchor-status ${statusClass(anchor.status)}`}>{statusText(anchor.status)}</span>
                </div>
                <p className="np-anchor-excerpt" title={anchor.text}>{anchor.text}</p>
                <div className="np-anchor-coords">
                  {coord(t('anchorSummary'), anchor.summary)}
                  {coord(t('anchorCharacters'), anchor.characters)}
                  {coord(t('anchorLocation'), anchor.location)}
                  {coord(t('anchorStoryTime'), anchor.storyTime)}
                  {coord(t('anchorPlotFunction'), anchor.plotFunction)}
                  {coord(t('anchorEmotion'), anchor.emotion)}
                  {coord(t('anchorTags'), anchor.tags)}
                </div>
                {anchor.error ? <div className="np-anchor-error" role="alert">{anchor.error}</div> : null}
                <div className="np-anchor-actions">
                  <button
                    type="button"
                    className="np-link-btn"
                    onClick={() => { void studio.actions.selectScene(anchor.sceneId) }}
                  >{t('anchorJump')}</button>
                  <button
                    type="button"
                    className="np-link-btn is-danger"
                    onClick={() => setConfirmDelete(anchor.id)}
                  >{t('delete')}</button>
                </div>
              </article>
            ))}
          </div>
        )}
      {confirmDelete ? (
        <Dialog
          t={t}
          title={t('deleteAnchorTitle')}
          onClose={() => setConfirmDelete(null)}
          footer={(
            <>
              <button type="button" className="np-btn" onClick={() => setConfirmDelete(null)}>{t('cancel')}</button>
              <button
                type="button"
                className="np-btn is-danger"
                onClick={() => {
                  const id = confirmDelete
                  setConfirmDelete(null)
                  void (studio.actions as any).deleteAnchor(id)
                }}
              >{t('delete')}</button>
            </>
          )}
        >
          <p>{t('deleteAnchorBody')}</p>
        </Dialog>
      ) : null}
    </div>
  )
}

interface OutlineMenuState {
  kind: 'scene' | 'chapter' | 'volume'
  id: string
  x: number
  y: number
}

interface RenameState {
  kind: 'scene' | 'chapter' | 'volume'
  id: string
  value: string
}

interface ChapterEditState {
  id: string
  title: string
  summary: string
  status: string
  targetWords: string
}

interface SceneEditState {
  id: string
  title: string
  status: string
  pov: string
  characters: string
  targetWords: string
  summary: string
  conflict: string
  hook: string
  foreshadowing: string
  notes: string
}

interface ConfirmDeleteState {
  kind: 'scene' | 'chapter' | 'volume'
  id: string
  title: string
}

/** Derived chapter progress: word count vs target, with a 0–1 ratio. */
function chapterProgress(chapter: { words: number; targetWords?: number }): number {
  if (!chapter.targetWords || chapter.targetWords <= 0) return 0
  return Math.min(1, chapter.words / chapter.targetWords)
}

/** Outline panel: volumes, chapters, scenes; selecting a scene drives the editor. */
function OutlinePanel({ studio, t }: any) {
  const state = useStudio(studio)
  const project = state.project
  const [menu, setMenu] = useState<OutlineMenuState | null>(null)
  const [renaming, setRenaming] = useState<RenameState | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<ConfirmDeleteState | null>(null)
  const [chapterEdit, setChapterEdit] = useState<ChapterEditState | null>(null)
  const [sceneEdit, setSceneEdit] = useState<SceneEditState | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const distribution = useMemo(() => {
    const counts = { draft: 0, writing: 0, done: 0 }
    let total = 0
    for (const volume of project?.outline.volumes ?? []) {
      for (const chapter of volume.chapters) {
        for (const scene of chapter.scenes) {
          const words = scene.words ?? 0
          total += words
          const status = scene.status === 'writing' || scene.status === 'done' ? scene.status : 'draft'
          counts[status] += words
        }
      }
    }
    return { total, ...counts }
  }, [project])

  useEffect(() => {
    if (!menu) return
    const onDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenu(null)
    }
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenu(null) }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [menu])

  if (!project) return <div className="np-panel-message">{t('noProject')}</div>

  const outlineSearch = typeof state.outlineSearch === 'string' ? state.outlineSearch : ''
  const outlineFilter = typeof state.outlineFilter === 'string' ? state.outlineFilter : 'all'
  const query = outlineSearch.trim().toLowerCase()
  const filtering = query !== '' || outlineFilter !== 'all'
  const collapsedVolumes: string[] = state.collapsed?.volumes ?? []
  const collapsedChapters: string[] = state.collapsed?.chapters ?? []

  const textOf = (...values: Array<string | string[] | number | undefined | null>): string =>
    values
      .flatMap(value => (Array.isArray(value) ? value : [value]))
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
  const matchesQuery = (text: string) => query === '' || text.includes(query)
  const sceneText = (scene: any) => textOf(
    scene.title, scene.summary, scene.pov, scene.characters,
    scene.conflict, scene.hook, scene.foreshadowing, scene.notes,
  )
  const sceneVisible = (scene: any) =>
    matchesQuery(sceneText(scene)) && (outlineFilter === 'all' || (scene.status ?? 'draft') === outlineFilter)

  const openMenu = (event: any, kind: 'scene' | 'chapter' | 'volume', id: string) => {
    event.stopPropagation()
    const rect = event.currentTarget.getBoundingClientRect()
    const width = 148
    const height = kind === 'chapter' ? 168 : 160
    const x = Math.min(Math.max(8, rect.right - width), window.innerWidth - width - 8)
    const y = Math.min(rect.bottom + 4, window.innerHeight - height - 8)
    setMenu({ kind, id, x, y })
  }

  const startRename = (kind: 'scene' | 'chapter' | 'volume', id: string, value: string) => {
    setMenu(null)
    setRenaming({ kind, id, value })
  }

  const commitRename = async () => {
    if (!renaming) return
    const next = renaming.value.trim()
    const current = renaming
    setRenaming(null)
    if (next === '') return
    if (current.kind === 'scene') await studio.actions.updateSceneMeta(current.id, { title: next })
    else if (current.kind === 'volume') await studio.actions.updateVolume(current.id, { title: next })
    else await studio.actions.updateChapter(current.id, { title: next })
  }

  const startChapterEdit = (chapter: { id: string; title: string; summary?: string; status?: string; targetWords?: number }) => {
    setMenu(null)
    setChapterEdit({
      id: chapter.id,
      title: chapter.title,
      summary: chapter.summary ?? '',
      status: chapter.status ?? 'draft',
      targetWords: chapter.targetWords !== undefined ? String(chapter.targetWords) : '',
    })
  }

  const commitChapterEdit = async () => {
    if (!chapterEdit) return
    const current = chapterEdit
    setChapterEdit(null)
    const patch: Record<string, unknown> = {
      title: current.title.trim() || t('unnamed'),
      summary: current.summary,
      status: current.status,
    }
    const target = Number(current.targetWords)
    patch.targetWords = current.targetWords.trim() === '' || !Number.isFinite(target) ? undefined : target
    await studio.actions.updateChapter(current.id, patch)
  }

  const startSceneEdit = (scene: any) => {
    setMenu(null)
    setSceneEdit({
      id: scene.id,
      title: scene.title ?? '',
      status: scene.status ?? 'draft',
      pov: scene.pov ?? '',
      characters: Array.isArray(scene.characters) ? scene.characters.join(', ') : (scene.characters ?? ''),
      targetWords: scene.targetWords !== undefined ? String(scene.targetWords) : '',
      summary: scene.summary ?? '',
      conflict: scene.conflict ?? '',
      hook: scene.hook ?? '',
      foreshadowing: scene.foreshadowing ?? '',
      notes: scene.notes ?? '',
    })
  }

  const commitSceneEdit = async () => {
    if (!sceneEdit) return
    const current = sceneEdit
    setSceneEdit(null)
    const clean = (value: string) => value.trim() === '' ? undefined : value.trim()
    const patch: Record<string, unknown> = {
      title: current.title.trim() || t('unnamed'),
      status: current.status,
      pov: clean(current.pov),
      characters: current.characters.split(',').map(part => part.trim()).filter(Boolean),
      summary: clean(current.summary),
      conflict: clean(current.conflict),
      hook: clean(current.hook),
      foreshadowing: clean(current.foreshadowing),
      notes: clean(current.notes),
    }
    const target = Number(current.targetWords)
    patch.targetWords = current.targetWords.trim() === '' || !Number.isFinite(target) ? undefined : target
    await studio.actions.updateSceneMeta(current.id, patch)
  }

  const renameInput = (kind: 'scene' | 'chapter' | 'volume', id: string, value: string) => (
    <input
      className="np-rename-input"
      autoFocus
      value={renaming?.kind === kind && renaming.id === id ? renaming.value : value}
      aria-label={kind === 'scene' ? t('sceneTitle') : kind === 'volume' ? t('volumeTitle') : t('chapterTitle')}
      onChange={event => setRenaming(current => current ? { ...current, value: event.target.value } : current)}
      onBlur={() => { void commitRename() }}
      onClick={event => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === 'Enter') { event.preventDefault(); void commitRename() }
        if (event.key === 'Escape') { event.preventDefault(); setRenaming(null) }
      }}
    />
  )

  const menuItem = (label: string, action: () => void, disabled = false, danger = false) => (
    <button
      type="button"
      className={`np-menu-item ${danger ? 'is-danger' : ''}`}
      disabled={disabled}
      onClick={() => { setMenu(null); action() }}
    >{label}</button>
  )

  const menuPanel = menu ? (
    <div
      ref={menuRef}
      className="np-menu"
      role="menu"
      style={{ left: menu.x, top: menu.y }}
      onPointerDown={event => event.stopPropagation()}
    >
      {menu.kind === 'scene' ? (() => {
        for (const volume of project.outline.volumes) {
          for (const chapter of volume.chapters) {
            const index = chapter.scenes.findIndex(scene => scene.id === menu.id)
            if (index === -1) continue
            const scene = chapter.scenes[index]!
            return (
              <>
                {menuItem(t('rename'), () => startRename('scene', scene.id, scene.title))}
                {menuItem(t('editDetails'), () => startSceneEdit(scene))}
                {menuItem(t('moveUp'), () => { void studio.actions.moveScene(scene.id, 'up') }, index === 0)}
                {menuItem(t('moveDown'), () => { void studio.actions.moveScene(scene.id, 'down') }, index === chapter.scenes.length - 1)}
                {menuItem(t('delete'), () => setConfirmDelete({ kind: 'scene', id: scene.id, title: scene.title }), false, true)}
              </>
            )
          }
        }
        return null
      })() : menu.kind === 'volume' ? (() => {
        const index = project.outline.volumes.findIndex(volume => volume.id === menu.id)
        if (index === -1) return null
        const volume = project.outline.volumes[index]!
        return (
          <>
            {menuItem(t('rename'), () => startRename('volume', volume.id, volume.title))}
            {menuItem(t('addChapter'), () => { void studio.actions.addChapter(volume.id) })}
            {menuItem(t('moveUp'), () => { void studio.actions.moveVolume(volume.id, 'up') }, index === 0)}
            {menuItem(t('moveDown'), () => { void studio.actions.moveVolume(volume.id, 'down') }, index === project.outline.volumes.length - 1)}
            {menuItem(t('delete'), () => setConfirmDelete({ kind: 'volume', id: volume.id, title: volume.title }), false, true)}
          </>
        )
      })() : (() => {
        for (const volume of project.outline.volumes) {
          const index = volume.chapters.findIndex(candidate => candidate.id === menu.id)
          if (index === -1) continue
          const chapter = volume.chapters[index]!
          return (
            <>
              {menuItem(t('rename'), () => startRename('chapter', chapter.id, chapter.title))}
              {menuItem(t('addScene'), () => { void studio.actions.addScene(chapter.id) })}
              {menuItem(t('editDetails'), () => startChapterEdit(chapter))}
              {menuItem(t('moveUp'), () => { void studio.actions.moveChapter(chapter.id, 'up') }, index === 0)}
              {menuItem(t('moveDown'), () => { void studio.actions.moveChapter(chapter.id, 'down') }, index === volume.chapters.length - 1)}
              {menuItem(t('delete'), () => setConfirmDelete({ kind: 'chapter', id: chapter.id, title: chapter.title }), false, true)}
            </>
          )
        }
        return null
      })()}
    </div>
  ) : null

  return (
    <div className="np-outline">
      <div className="np-outline-toolbar">
        <input
          className="np-outline-search"
          type="search"
          value={outlineSearch}
          placeholder={t('searchPlaceholder')}
          aria-label={t('search')}
          onChange={event => studio.actions.setOutlineSearch(event.target.value)}
        />
        <select
          className="np-outline-filter"
          value={outlineFilter}
          aria-label={t('statusFilter')}
          onChange={event => studio.actions.setOutlineFilter(event.target.value)}
        >
          <option value="all">{t('filterAll')}</option>
          <option value="draft">{t('draft')}</option>
          <option value="writing">{t('writing')}</option>
          <option value="done">{t('done')}</option>
        </select>
        <button
          type="button"
          className="np-btn"
          title={t('addVolume')}
          aria-label={t('addVolume')}
          onClick={() => { void studio.actions.addVolume() }}
        ><Icon name="plus" size={12} />{t('addVolume')}</button>
      </div>
      <div className="np-distribution" title={t('wordDistribution')}>
        <span className="np-distribution-total">{t('totalWords')} {distribution.total}</span>
        <span className="np-distribution-track" aria-hidden="true">
          {(['draft', 'writing', 'done'] as const).map(status => (
            <span
              key={status}
              className={`np-distribution-seg is-${status}`}
              style={{ width: `${distribution.total > 0 ? (distribution[status] / distribution.total) * 100 : 0}%` }}
            />
          ))}
        </span>
        <span className="np-distribution-legend">
          {(['draft', 'writing', 'done'] as const).map(status => (
            <span key={status}>
              <span className={`np-status-dot is-${status}`} aria-hidden="true" />
              {statusLabel(t, status)} {distribution[status]}
            </span>
          ))}
        </span>
      </div>
      {project.outline.volumes.map(volume => {
        const volumeExpanded = filtering || !collapsedVolumes.includes(volume.id)
        const chapterViews = volume.chapters
          .map(chapter => ({ chapter, scenes: chapter.scenes.filter(sceneVisible) }))
          .filter(({ chapter, scenes }) => !filtering || matchesQuery(textOf(chapter.title, chapter.summary)) || scenes.length > 0)
        if (filtering && !matchesQuery(textOf(volume.title, volume.summary)) && chapterViews.length === 0) return null
        const volumeWords = volume.chapters.reduce((sum, chapter) => sum + (chapter.words ?? 0), 0)
        return (
          <section key={volume.id} className="np-volume">
            <div className="np-volume-head">
              <button
                type="button"
                className={`np-collapse-btn ${volumeExpanded ? 'is-open' : ''}`}
                title={t(volumeExpanded ? 'collapse' : 'expand')}
                aria-label={t(volumeExpanded ? 'collapse' : 'expand')}
                aria-expanded={volumeExpanded}
                onClick={() => { void studio.actions.toggleVolumeCollapsed(volume.id) }}
              ><Icon name="chevron" size={12} /></button>
              {renaming?.kind === 'volume' && renaming.id === volume.id
                ? renameInput('volume', volume.id, volume.title)
                : <h3
                    className="np-volume-title"
                    title={volume.title}
                    onDoubleClick={() => startRename('volume', volume.id, volume.title)}
                  >{volume.title}</h3>}
              {volume.status
                ? <span className={`np-status-dot is-${volume.status}`} aria-hidden="true" />
                : null}
              <span className="np-volume-meta">{volumeWords} {t('words')} · {volume.chapters.length} {t('chapters')}</span>
              <button
                type="button"
                className="np-link-btn"
                title={t('addChapter')}
                onClick={() => { void studio.actions.addChapter(volume.id) }}
              ><Icon name="plus" size={12} />{t('addChapter')}</button>
              <button
                type="button"
                className="np-icon-btn"
                title={t('more')}
                aria-label={t('more')}
                onClick={event => openMenu(event, 'volume', volume.id)}
              ><Icon name="more" size={12} /></button>
            </div>
            {volumeExpanded ? chapterViews.map(({ chapter, scenes }) => {
              const chapterExpanded = filtering || !collapsedChapters.includes(chapter.id)
              return (
                <div key={chapter.id} className="np-chapter">
                  <div className="np-chapter-head">
                    <button
                      type="button"
                      className={`np-collapse-btn ${chapterExpanded ? 'is-open' : ''}`}
                      title={t(chapterExpanded ? 'collapse' : 'expand')}
                      aria-label={t(chapterExpanded ? 'collapse' : 'expand')}
                      aria-expanded={chapterExpanded}
                      onClick={() => { void studio.actions.toggleChapterCollapsed(chapter.id) }}
                    ><Icon name="chevron" size={12} /></button>
                    {renaming?.kind === 'chapter' && renaming.id === chapter.id
                      ? renameInput('chapter', chapter.id, chapter.title)
                      : <span
                          className="np-chapter-title"
                          onDoubleClick={() => startRename('chapter', chapter.id, chapter.title)}
                        >{chapter.title}</span>}
                    {chapter.status && <span className={`np-status-dot is-${chapter.status}`} aria-hidden="true" />}
                    <button type="button" className="np-icon-btn" title={t('addScene')} aria-label={t('addScene')} onClick={() => { void studio.actions.addScene(chapter.id) }}><Icon name="plus" size={12} /></button>
                    <button type="button" className="np-icon-btn" title={t('more')} aria-label={t('more')} onClick={event => openMenu(event, 'chapter', chapter.id)}><Icon name="more" size={12} /></button>
                  </div>
                  {(chapter.summary || chapter.targetWords || chapter.words > 0) ? (
                    <div className="np-chapter-meta">
                      {chapter.summary ? <span className="np-chapter-summary" title={chapter.summary}>{chapter.summary}</span> : null}
                      <span className="np-chapter-progress">
                        <span className="np-chapter-progress-text">
                          {chapter.words}{chapter.targetWords ? ` / ${chapter.targetWords}` : ''} {t('words')} · {chapter.sceneCount} {t('scenes')}
                        </span>
                        {chapter.targetWords && chapter.targetWords > 0 ? (
                          <span className="np-progress-track">
                            <span className="np-progress-fill" style={{ width: `${Math.round(chapterProgress(chapter) * 100)}%` }} />
                          </span>
                        ) : null}
                      </span>
                    </div>
                  ) : null}
                  {chapterExpanded ? (
                    <>
                      {scenes.length === 0 && chapter.scenes.length === 0
                        ? <div className="np-empty-hint">{t('noScenes')}</div>
                        : null}
                      {scenes.map(scene => (
                        <div
                          key={scene.id}
                          className={`np-scene ${scene.id === state.activeSceneId ? 'is-active' : ''}`}
                        >
                          {renaming?.kind === 'scene' && renaming.id === scene.id
                            ? renameInput('scene', scene.id, scene.title)
                            : <button
                                type="button"
                                className="np-scene-main"
                                onClick={() => { void studio.actions.selectScene(scene.id) }}
                                onDoubleClick={() => startRename('scene', scene.id, scene.title)}
                              >
                                <span className="np-scene-title">{scene.title}</span>
                                <span className="np-scene-meta">
                                  <span className={`np-status-dot is-${scene.status ?? 'draft'}`} aria-hidden="true" />
                                  {statusLabel(t, scene.status)} · {scene.words} {t('words')}
                                </span>
                              </button>}
                          <button
                            type="button"
                            className="np-icon-btn np-scene-more"
                            title={t('more')}
                            aria-label={t('more')}
                            onClick={event => openMenu(event, 'scene', scene.id)}
                          ><Icon name="more" size={12} /></button>
                        </div>
                      ))}
                    </>
                  ) : null}
                </div>
              )
            }) : null}
          </section>
        )
      })}
      {menuPanel}
      {confirmDelete ? (
        <Dialog
          t={t}
          title={
            confirmDelete.kind === 'chapter'
              ? t('deleteChapterTitle')
              : confirmDelete.kind === 'volume'
                ? t('deleteVolumeTitle')
                : t('confirmDeleteTitle')
          }
          onClose={() => setConfirmDelete(null)}
          footer={(
            <>
              <button type="button" className="np-btn" onClick={() => setConfirmDelete(null)}>{t('cancel')}</button>
              <button
                type="button"
                className="np-btn is-danger"
                onClick={() => {
                  const target = confirmDelete
                  setConfirmDelete(null)
                  if (target.kind === 'chapter') void studio.actions.deleteChapter(target.id)
                  else if (target.kind === 'volume') void studio.actions.deleteVolume(target.id)
                  else void studio.actions.deleteScene(target.id)
                }}
              >{t('delete')}</button>
            </>
          )}
        >
          <p>{(
            confirmDelete.kind === 'chapter'
              ? t('deleteChapterBody')
              : confirmDelete.kind === 'volume'
                ? t('deleteVolumeBody')
                : t('confirmDeleteBody')
          ).replace('{title}', confirmDelete.title)}</p>
        </Dialog>
      ) : null}
      {chapterEdit ? (
        <Dialog
          t={t}
          title={t('chapterDetails')}
          onClose={() => setChapterEdit(null)}
          footer={(
            <>
              <button type="button" className="np-btn" onClick={() => setChapterEdit(null)}>{t('cancel')}</button>
              <button type="button" className="np-btn is-primary" onClick={() => { void commitChapterEdit() }}>{t('save')}</button>
            </>
          )}
        >
          <label className="np-field">
            <span>{t('chapterTitle')}</span>
            <input
              autoFocus
              value={chapterEdit.title}
              onChange={event => setChapterEdit(current => current ? { ...current, title: event.target.value } : current)}
              onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); void commitChapterEdit() } }}
            />
          </label>
          <label className="np-field">
            <span>{t('chapterStatus')}</span>
            <select
              value={chapterEdit.status}
              onChange={event => setChapterEdit(current => current ? { ...current, status: event.target.value } : current)}
            >
              <option value="draft">{t('draft')}</option>
              <option value="writing">{t('writing')}</option>
              <option value="done">{t('done')}</option>
            </select>
          </label>
          <label className="np-field">
            <span>{t('targetWords')}</span>
            <input
              type="number"
              min={0}
              value={chapterEdit.targetWords}
              placeholder={t('targetWordsPlaceholder')}
              onChange={event => setChapterEdit(current => current ? { ...current, targetWords: event.target.value } : current)}
            />
          </label>
          <label className="np-field">
            <span>{t('summary')}</span>
            <textarea
              className="np-summary-input"
              value={chapterEdit.summary}
              placeholder={t('summaryPlaceholder')}
              onChange={event => setChapterEdit(current => current ? { ...current, summary: event.target.value } : current)}
            />
          </label>
        </Dialog>
      ) : null}
      {sceneEdit ? (
        <Dialog
          t={t}
          title={t('sceneDetails')}
          onClose={() => setSceneEdit(null)}
          footer={(
            <>
              <button type="button" className="np-btn" onClick={() => setSceneEdit(null)}>{t('cancel')}</button>
              <button type="button" className="np-btn is-primary" onClick={() => { void commitSceneEdit() }}>{t('save')}</button>
            </>
          )}
        >
          <label className="np-field">
            <span>{t('sceneTitle')}</span>
            <input
              autoFocus
              value={sceneEdit.title}
              onChange={event => setSceneEdit(current => current ? { ...current, title: event.target.value } : current)}
              onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); void commitSceneEdit() } }}
            />
          </label>
          <label className="np-field">
            <span>{t('sceneStatus')}</span>
            <select
              value={sceneEdit.status}
              onChange={event => setSceneEdit(current => current ? { ...current, status: event.target.value } : current)}
            >
              <option value="draft">{t('draft')}</option>
              <option value="writing">{t('writing')}</option>
              <option value="done">{t('done')}</option>
            </select>
          </label>
          <label className="np-field">
            <span>{t('pov')}</span>
            <input
              value={sceneEdit.pov}
              onChange={event => setSceneEdit(current => current ? { ...current, pov: event.target.value } : current)}
            />
          </label>
          <label className="np-field">
            <span>{t('characters')}</span>
            <input
              value={sceneEdit.characters}
              placeholder={t('charactersPlaceholder')}
              onChange={event => setSceneEdit(current => current ? { ...current, characters: event.target.value } : current)}
            />
          </label>
          <label className="np-field">
            <span>{t('targetWords')}</span>
            <input
              type="number"
              min={0}
              value={sceneEdit.targetWords}
              placeholder={t('targetWordsPlaceholder')}
              onChange={event => setSceneEdit(current => current ? { ...current, targetWords: event.target.value } : current)}
            />
          </label>
          <label className="np-field">
            <span>{t('summary')}</span>
            <textarea
              className="np-detail-textarea"
              value={sceneEdit.summary}
              placeholder={t('summaryPlaceholder')}
              onChange={event => setSceneEdit(current => current ? { ...current, summary: event.target.value } : current)}
            />
          </label>
          <label className="np-field">
            <span>{t('sceneConflict')}</span>
            <textarea
              className="np-detail-textarea"
              value={sceneEdit.conflict}
              onChange={event => setSceneEdit(current => current ? { ...current, conflict: event.target.value } : current)}
            />
          </label>
          <label className="np-field">
            <span>{t('hook')}</span>
            <textarea
              className="np-detail-textarea"
              value={sceneEdit.hook}
              onChange={event => setSceneEdit(current => current ? { ...current, hook: event.target.value } : current)}
            />
          </label>
          <label className="np-field">
            <span>{t('foreshadowing')}</span>
            <textarea
              className="np-detail-textarea"
              value={sceneEdit.foreshadowing}
              onChange={event => setSceneEdit(current => current ? { ...current, foreshadowing: event.target.value } : current)}
            />
          </label>
          <label className="np-field">
            <span>{t('notes')}</span>
            <textarea
              className="np-detail-textarea"
              value={sceneEdit.notes}
              onChange={event => setSceneEdit(current => current ? { ...current, notes: event.target.value } : current)}
            />
          </label>
        </Dialog>
      ) : null}
    </div>
  )
}

function ChatView({ renderSlot }: any) {
  return <>{renderSlot('conversation.session', { view: 'chat' })}</>
}

/** Chat panel: binds one real DSH session and renders its embedded conversation. */
function ChatPanel({ panel, studio, t, createSession, quoteIntoSession, useSessions, renderFactorySlot }: any) {
  const state = useStudio(studio)
  const project = state.project
  const sessionId = typeof panel.params.sessionId === 'string' ? panel.params.sessionId : null
  const sessions = useSessions((snapshot: any) => snapshot)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Only sessions registered by Novel Studio for this project are shown.
  // General DSH conversations in the same directory are never mixed in.
  const registered = new Set(state.chatSessionIds)
  const candidates = project
    ? Object.values(sessions.byId as Record<string, any>)
      .filter((session: any) => registered.has(session.id) && session.cwd === project.path)
      .sort((a: any, b: any) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
    : []

  // First open: follow the project's most recent dedicated session instead of asking.
  useEffect(() => {
    if (sessionId || panel.params.sessionId !== undefined || !project) return
    if (state.chatSessionIds.length === 0) return
    if (candidates.length > 0) studio.actions.setPanelParams(panel.id, { sessionId: candidates[0].id })
  }, [sessionId, candidates.length, panel.params.sessionId])

  const choose = (id: string) => {
    setError(null)
    studio.actions.setPanelParams(panel.id, { sessionId: id === '' ? null : id })
  }

  const create = async () => {
    if (!project) return
    setBusy(true)
    setError(null)
    try {
      const id = await createSession(project.path)
      await studio.actions.createChatSession(id)
      studio.actions.setPanelParams(panel.id, { sessionId: id })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught))
    } finally {
      setBusy(false)
    }
  }

  const toolbar = (
    <div className="np-chat-toolbar">
      <select value={sessionId ?? ''} aria-label={t('chat')} onChange={event => choose(event.target.value)}>
        <option value="">{t('chooseSession')}</option>
        {candidates.map((session: any) => (
          <option key={session.id} value={session.id}>{session.displayTitle ?? session.title ?? session.id}</option>
        ))}
        {sessionId && !candidates.some((session: any) => session.id === sessionId)
          ? <option value={sessionId}>{sessionId}</option>
          : null}
      </select>
      <button type="button" className="np-btn" disabled={busy || !project} onClick={() => { void create() }}>
        {busy ? t('creating') : t('newChat')}
      </button>
    </div>
  )

  if (!project) return <div className="np-panel-message">{t('noProject')}</div>
  if (!sessionId) {
    return (
      <div className="np-chat">
        {toolbar}
        {error ? <div className="np-panel-error">{error}</div> : null}
        <div className="np-panel-message">{t('chatEmptyDedicated')}</div>
      </div>
    )
  }

  return (
    <div className="np-chat">
      {toolbar}
      {error ? <div className="np-panel-error">{error}</div> : null}
      {state.selection ? (
        <div className="np-quote-bar">
          <span className="np-quote-text" title={state.selection.text}>{state.selection.text}</span>
          <button type="button" className="np-btn" onClick={() => {
            const ok = quoteIntoSession(sessionId, state.selection.text)
            setError(ok ? null : t('quoteFailed'))
          }}>{t('quote')}</button>
          <button type="button" className="np-icon-btn" title={t('clearQuote')} aria-label={t('clearQuote')} onClick={() => studio.actions.clearSelection()}><Icon name="close" size={12} /></button>
        </div>
      ) : null}
      <div className="np-chat-body">
        {renderFactorySlot(
          'conversation.content',
          {
            variant: 'embedded',
            phase: 'active',
            hero: false,
            onWorkspaceSelected: () => Promise.resolve(),
          },
          { slots: { views: ChatView } },
        )}
      </div>
    </div>
  )
}

interface DragState {
  panelId: string
  x: number
  y: number
  targetId: string | null
  zone: DropZone
}

interface PanelContext {
  api: StudioActions
  state: StudioState
  renderSlot: (name: string, props: Record<string, unknown>, options?: { entryKey?: string }) => any
  SessionProvider: any
  retainSession: (id: string) => any
  t: (key: string) => string
  kinds: Array<{ key: string; label: string }>
  drag: DragState | null
  setDrag: (drag: DragState | null) => void
}

function panelTitle(panel: PanelInstance, t: (key: string) => string): string {
  return (BUILTIN_KINDS as readonly string[]).includes(panel.kind) ? t(panel.kind) : panel.kind
}

function dropZoneFor(element: Element, x: number, y: number): DropZone {
  const rect = element.getBoundingClientRect()
  const px = (x - rect.left) / Math.max(1, rect.width)
  const py = (y - rect.top) / Math.max(1, rect.height)
  if (px < 0.25) return 'left'
  if (px > 0.75) return 'right'
  if (py < 0.25) return 'top'
  if (py > 0.75) return 'bottom'
  return 'center'
}

/** One panel instance: header, pointer drag-to-split, split buttons, and its slot outlet. */
function PanelLeaf({ panel, ctx }: { panel: PanelInstance; ctx: PanelContext }) {
  const { api, state, renderSlot, SessionProvider, retainSession, t, kinds, drag, setDrag } = ctx
  const active = state.layout.activePanelId === panel.id
  const sessionId = panel.kind === 'chat' && typeof panel.params.sessionId === 'string' ? panel.params.sessionId : null
  const [binding, setBinding] = useState<{ id: string; reference: any } | null>(null)
  const [referenceError, setReferenceError] = useState<string | null>(null)
  const reference = binding !== null && binding.id === sessionId ? binding.reference : null

  useEffect(() => {
    if (!sessionId) {
      setBinding(null)
      setReferenceError(null)
      return
    }
    try {
      const retained = retainSession(sessionId)
      setBinding({ id: sessionId, reference: retained })
      setReferenceError(null)
      return () => {
        setBinding(current => current?.reference === retained ? null : current)
        retained.release()
      }
    } catch (error) {
      setBinding(null)
      const message = error instanceof Error ? error.message : String(error)
      setReferenceError(message)
      // Drop the unusable binding so the chat panel returns to its session picker.
      api.actions.setPanelParams(panel.id, { sessionId: null })
      api.actions.setNotice(t('sessionUnavailable') + message)
    }
  }, [sessionId])

  const known = kinds.some(kind => kind.key === panel.kind)
  const outlet = known ? renderSlot('novel.panel', { panel, studio: api }, { entryKey: panel.kind }) : null
  const isLast = listPanels(state.layout.root).length <= 1

  const startDrag = (event: any) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    const grip = event.currentTarget as HTMLElement
    try { grip.setPointerCapture(event.pointerId) } catch { /* capture is optional hardening */ }
    let last: { targetId: string; zone: DropZone } | null = null
    const move = (moveEvent: PointerEvent) => {
      const stack = document.elementsFromPoint(moveEvent.clientX, moveEvent.clientY)
      let target: Element | null = null
      for (const node of stack) {
        const candidate = node.closest('[data-novel-panel-id]')
        if (candidate) { target = candidate; break }
      }
      const targetId = target?.getAttribute('data-novel-panel-id') ?? null
      if (!targetId || targetId === panel.id) {
        last = null
        setDrag({ panelId: panel.id, x: moveEvent.clientX, y: moveEvent.clientY, targetId: null, zone: 'center' })
        return
      }
      const zone = dropZoneFor(target!, moveEvent.clientX, moveEvent.clientY)
      last = { targetId, zone }
      setDrag({ panelId: panel.id, x: moveEvent.clientX, y: moveEvent.clientY, targetId, zone })
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      setDrag(null)
      if (last && last.targetId !== panel.id) api.actions.movePanel(panel.id, last.targetId, last.zone)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  return (
    <div
      className={`np-panel ${active ? 'is-active' : ''} ${drag?.panelId === panel.id ? 'is-dragging' : ''}`}
      data-novel-panel-id={panel.id}
      data-novel-panel-kind={panel.kind}
      onPointerDown={() => api.actions.setActivePanel(panel.id)}
    >
      <div className="np-panel-head">
        <span
          className="np-grip"
          role="button"
          tabIndex={-1}
          aria-label={t('dragPanel')}
          title={t('dragPanel')}
          onPointerDown={startDrag}
        ><Icon name="grip" size={14} /></span>
        <span className="np-panel-title">{panelTitle(panel, t)}</span>
        <button type="button" className="np-icon-btn" title={t('splitRight')} aria-label={t('splitRight')} onClick={() => api.actions.splitPanel(panel.id, 'row', panel.kind, {})}><Icon name="splitRight" size={13} /></button>
        <button type="button" className="np-icon-btn" title={t('splitDown')} aria-label={t('splitDown')} onClick={() => api.actions.splitPanel(panel.id, 'column', panel.kind, {})}><Icon name="splitDown" size={13} /></button>
        <button type="button" className="np-icon-btn" title={t('closePanel')} aria-label={t('closePanel')} disabled={isLast} onClick={() => api.actions.removePanel(panel.id)}><Icon name="close" size={12} /></button>
      </div>
      <div className="np-panel-body">
        {!known
          ? <div className="np-panel-message">{t('unknownPanel')}</div>
          : sessionId
            ? reference
              ? <SessionProvider key={sessionId} session={reference}>{outlet}</SessionProvider>
              : <div className="np-panel-message">{referenceError ?? t('connecting')}</div>
            : outlet}
      </div>
      {drag && drag.targetId === panel.id ? <div className={`np-drop np-drop-${drag.zone}`} aria-hidden="true" /> : null}
    </div>
  )
}

/** Split node with a draggable divider that updates the ratio. */
function SplitView({ node, ctx }: { node: SplitNode; ctx: PanelContext }) {
  const { api } = ctx
  const container = useRef<HTMLDivElement>(null)

  const startResize = (event: any) => {
    event.preventDefault()
    const element = container.current
    if (!element) return
    const target = event.currentTarget as HTMLElement
    try { target.setPointerCapture(event.pointerId) } catch { /* capture is optional hardening */ }
    const rect = element.getBoundingClientRect()
    const move = (moveEvent: PointerEvent) => {
      const ratio = node.dir === 'row'
        ? (moveEvent.clientX - rect.left) / Math.max(1, rect.width)
        : (moveEvent.clientY - rect.top) / Math.max(1, rect.height)
      api.actions.setRatio(node.id, ratio)
    }
    const up = () => {
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerup', up)
      target.removeEventListener('pointercancel', up)
    }
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerup', up)
    target.addEventListener('pointercancel', up)
  }

  const onKeyDown = (event: any) => {
    const decrease = node.dir === 'row' ? 'ArrowLeft' : 'ArrowUp'
    const increase = node.dir === 'row' ? 'ArrowRight' : 'ArrowDown'
    if (event.key !== decrease && event.key !== increase) return
    event.preventDefault()
    const step = event.shiftKey ? 0.08 : 0.03
    api.actions.setRatio(node.id, node.ratio + (event.key === increase ? step : -step))
  }

  const first = { flex: `${node.ratio} 1 0%` }
  const second = { flex: `${1 - node.ratio} 1 0%` }

  return (
    <div ref={container} className={`np-split ${node.dir === 'row' ? 'np-row' : 'np-column'}`}>
      <div className="np-split-child" style={first}><LayoutView node={node.children[0]} ctx={ctx} /></div>
      <div
        className="np-divider"
        role="separator"
        tabIndex={0}
        aria-valuemin={10}
        aria-valuemax={90}
        aria-valuenow={Math.round(node.ratio * 100)}
        aria-orientation={node.dir === 'row' ? 'vertical' : 'horizontal'}
        onPointerDown={startResize}
        onKeyDown={onKeyDown}
      />
      <div className="np-split-child" style={second}><LayoutView node={node.children[1]} ctx={ctx} /></div>
    </div>
  )
}

function LayoutView({ node, ctx }: { node: LayoutNode; ctx: PanelContext }) {
  if (node.type === 'panel') return <PanelLeaf panel={node.panel} ctx={ctx} />
  return <SplitView node={node} ctx={ctx} />
}

/** The main panel: project bar, dialogs, empty state, and recursive layout. */
function NovelStudio(props: any) {
  const {
    api,
    retainSession,
    useKinds,
    renderSlot,
    SessionProvider,
    useWorkspaces,
    pickDirectory,
    t,
  } = props
  const state = useStudio(api)
  const workspaces = useWorkspaces((snapshot: any) => snapshot.items)
  const listedKinds = useKinds((kinds: Array<{ key: string; label: string }>) => kinds)
  const [pathInput, setPathInput] = useState('')
  const [titleInput, setTitleInput] = useState('')
  const [dialog, setDialog] = useState<'open' | 'new' | null>(null)
  const [drag, setDrag] = useState<DragState | null>(null)

  useEffect(() => {
    void api.actions.autoOpen()
  }, [])

  useEffect(() => {
    const flush = () => { void api.actions.saveAllDirty() }
    const visibility = () => { if (document.visibilityState === 'hidden') flush() }
    window.addEventListener('beforeunload', flush)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      window.removeEventListener('beforeunload', flush)
      document.removeEventListener('visibilitychange', visibility)
      flush()
    }
  }, [])

  const workspaceKey = useMemo(
    () => (Array.isArray(workspaces) ? workspaces.map((workspace: any) => workspace.path).join('\n') : ''),
    [workspaces],
  )

  useEffect(() => {
    const paths = workspaceKey === '' ? [] : workspaceKey.split('\n')
    if (paths.length > 0) void api.actions.probeWorkspaces(paths)
  }, [workspaceKey])

  const kinds = listedKinds.map((kind: { key: string; label: string }) => ({
    key: kind.key,
    label: (BUILTIN_KINDS as readonly string[]).includes(kind.key) ? t(kind.key) : kind.label,
  }))

  const projectOptions = useMemo(() => {
    const options: Array<{ path: string; title: string }> = []
    const add = (path: string, title: string) => {
      if (path && !options.some(option => option.path === path)) options.push({ path, title: title || path })
    }
    if (state.project) add(state.project.path, state.project.title)
    for (const item of state.recentProjects) add(item.path, item.title)
    for (const item of state.knownProjects) add(item.path, item.title)
    return options
  }, [state.knownProjects, state.recentProjects, state.project])

  const openPath = () => {
    const target = pathInput.trim()
    if (target === '') {
      api.actions.setNotice(t('needPath'))
      return
    }
    setDialog(null)
    void api.actions.openProject(target)
  }

  const createAtPath = () => {
    const target = pathInput.trim()
    if (target === '') {
      api.actions.setNotice(t('needPath'))
      return
    }
    setDialog(null)
    void api.actions.createProject(target, titleInput.trim() || undefined)
  }

  const openDialog = (kind: 'open' | 'new') => {
    setPathInput('')
    setTitleInput('')
    setDialog(kind)
  }

  const projectRow = (item: { path: string; title: string }, action: () => void) => (
    <button type="button" key={item.path} className="np-project-row" onClick={action} title={item.path}>
      <span className="np-project-row-title">{item.title}</span>
      <span className="np-project-row-path">{item.path}</span>
    </button>
  )

  const dialogNode = dialog === 'open' ? (
    <Dialog
      t={t}
      title={t('openTitle')}
      onClose={() => setDialog(null)}
      footer={(
        <>
          <button type="button" className="np-btn" onClick={() => setDialog(null)}>{t('cancel')}</button>
          <button type="button" className="np-btn is-primary" onClick={openPath}>{t('openAction')}</button>
        </>
      )}
    >
      <label className="np-field">
        <span>{t('projectPath')}</span>
        <div className="np-field-row">
          <input
            autoFocus
            value={pathInput}
            placeholder={t('projectPathHint')}
            onChange={event => setPathInput(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') openPath() }}
          />
          <button type="button" className="np-btn" onClick={async () => { const picked = await pickDirectory(); if (picked) setPathInput(picked) }}>{t('browse')}</button>
        </div>
      </label>
      {state.recentProjects.length > 0 ? (
        <div className="np-dialog-section">
          <h3>{t('recentProjects')}</h3>
          {state.recentProjects.map(item => projectRow(item, () => { setDialog(null); void api.actions.openProject(item.path) }))}
        </div>
      ) : null}
      {state.knownProjects.length > 0 ? (
        <div className="np-dialog-section">
          <h3>{t('workspaceProjects')}</h3>
          {state.knownProjects.map(item => projectRow(item, () => { setDialog(null); void api.actions.openProject(item.path) }))}
        </div>
      ) : null}
    </Dialog>
  ) : dialog === 'new' ? (
    <Dialog
      t={t}
      title={t('newTitle')}
      onClose={() => setDialog(null)}
      footer={(
        <>
          <button type="button" className="np-btn" onClick={() => setDialog(null)}>{t('cancel')}</button>
          <button type="button" className="np-btn is-primary" onClick={createAtPath}>{t('createAction')}</button>
        </>
      )}
    >
      <label className="np-field">
        <span>{t('projectPath')}</span>
        <div className="np-field-row">
          <input
            autoFocus
            value={pathInput}
            placeholder={t('projectPathHint')}
            onChange={event => setPathInput(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter') createAtPath() }}
          />
          <button type="button" className="np-btn" onClick={async () => {
            const picked = await pickDirectory()
            if (picked) {
              setPathInput(picked)
              if (titleInput.trim() === '') setTitleInput(picked.split('/').filter(Boolean).pop() ?? '')
            }
          }}>{t('browse')}</button>
        </div>
      </label>
      <label className="np-field">
        <span>{t('bookTitle')}</span>
        <input
          value={titleInput}
          onChange={event => setTitleInput(event.target.value)}
          onKeyDown={(event) => { if (event.key === 'Enter') createAtPath() }}
        />
      </label>
    </Dialog>
  ) : null

  const context: PanelContext = {
    api,
    state,
    renderSlot,
    SessionProvider,
    retainSession,
    t,
    kinds,
    drag,
    setDrag,
  }

  const dragPanel = drag ? listPanels(state.layout.root).find(panel => panel.id === drag.panelId) : null

  return (
    <div className={`np-root ${drag ? 'is-dragging' : ''}`}>
      <header className="np-topbar">
        <div className="np-topbar-group">
          <span className="np-brand"><NovelIcon size={16} />{t('panel')}</span>
          <select
            className="np-select np-project-select"
            value={state.project?.path ?? ''}
            aria-label={t('chooseProject')}
            onChange={(event) => { if (event.target.value) void api.actions.openProject(event.target.value) }}
          >
            <option value="">{t('chooseProject')}</option>
            {projectOptions.map(option => (
              <option key={option.path} value={option.path}>{option.title}</option>
            ))}
          </select>
          <button type="button" className="np-btn" onClick={() => openDialog('open')}>{t('openProject')}</button>
          <button type="button" className="np-btn" onClick={() => openDialog('new')}>{t('newProject')}</button>
        </div>
        <div className="np-topbar-group np-topbar-right">
          {state.project
            ? <span className="np-stats">{state.project.totalWords} {t('words')} · {state.project.sceneCount} {t('scenes')}</span>
            : null}
          <select
            className="np-select"
            value=""
            aria-label={t('addPanel')}
            onChange={(event) => {
              const kind = event.target.value
              if (kind) api.actions.addPanel(kind)
              event.target.value = ''
            }}
          >
            <option value="">{t('addPanel')}</option>
            {kinds.map(kind => <option key={kind.key} value={kind.key}>{kind.label}</option>)}
          </select>
          <select
            className="np-select"
            value=""
            aria-label={t('layout')}
            onChange={(event) => {
              const preset = event.target.value
              if (preset) api.actions.applyPreset(preset as any)
              event.target.value = ''
            }}
          >
            <option value="">{t('layout')}</option>
            <option value="default">{t('layoutDefault')}</option>
            <option value="focus">{t('layoutFocus')}</option>
            <option value="outline">{t('layoutOutline')}</option>
            <option value="writeChat">{t('layoutWriteChat')}</option>
          </select>
        </div>
      </header>
      {state.error ? (
        <div className="np-banner is-error" role="alert">
          <span>{state.error}</span>
          <button type="button" className="np-icon-btn" aria-label={t('close')} onClick={() => api.actions.dismissError()}><Icon name="close" size={12} /></button>
        </div>
      ) : null}
      {state.pollError ? (
        <div className="np-banner is-error" role="alert">
          <span>{state.pollError}</span>
        </div>
      ) : null}
      {state.notice ? (
        <div className="np-banner is-notice" role="status">
          <span>{state.notice}</span>
          <button type="button" className="np-icon-btn" aria-label={t('close')} onClick={() => api.actions.setNotice(null)}><Icon name="close" size={12} /></button>
        </div>
      ) : null}
      {state.project ? (
        <div className="np-workspace">
          <LayoutView node={state.layout.root} ctx={context} />
        </div>
      ) : state.loading ? (
        <div className="np-empty">{t('loading')}</div>
      ) : (
        <div className="np-empty">
          <div className="np-empty-card">
            <span className="np-empty-icon"><Icon name="book" size={28} /></span>
            <h2>{t('emptyTitle')}</h2>
            <p>{t('emptyHint')}</p>
            <div className="np-empty-actions">
              <button type="button" className="np-btn is-primary" onClick={() => openDialog('new')}>{t('newProject')}</button>
              <button type="button" className="np-btn" onClick={() => openDialog('open')}>{t('openProject')}</button>
            </div>
            {state.recentProjects.length > 0 ? (
              <div className="np-empty-recent">
                <h3>{t('recentProjects')}</h3>
                {state.recentProjects.slice(0, 4).map(item => projectRow(item, () => { void api.actions.openProject(item.path) }))}
              </div>
            ) : null}
          </div>
        </div>
      )}
      {dialogNode}
      {drag && dragPanel ? (
        <div className="np-drag-ghost" style={{ left: drag.x + 14, top: drag.y + 14 }}>
          {panelTitle(dragPanel, t)}
        </div>
      ) : null}
    </div>
  )
}

export const inject = ['slots', 'locale', 'sessions', 'connection', 'uiWorkspace']

export function apply(ctx: any): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'novel-panel: dictionaries')

  ctx.effect(() => {
    const style = document.createElement('style')
    style.setAttribute('data-dsh-novel-panel', '')
    style.textContent = css
    document.head.appendChild(style)
    return () => style.remove()
  }, 'novel-panel: styles')

  const t = ctx.locale.bind(NS)
  const translate = (key: string, vars?: Record<string, string>): string => {
    let text = t(key)
    if (vars) {
      for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, value)
    }
    return text
  }
  const store = createStudioStore(
    (endpoint: string, payload: unknown) => ctx.connection.rpc.call('/novel', endpoint, payload),
    translate,
  )

  const retainSession = (sessionId: string) =>
    ctx.sessions.retain(sessionId, { source: 'novel-panel', facets: { conversation: true } })

  const createSession = (cwd: string) => ctx.sessions.create({ cwd, agentPreset: 'novel-studio' })

  const quoteIntoSession = (sessionId: string, text: string): boolean => {
    try {
      const binding = ctx.sessions.binding(sessionId)
      const conversation = ctx.get('conversation')
      if (!binding || !conversation) return false
      const input = conversation.input.for(binding.ctx)
      return input.insertQuote(text) === true
    } catch {
      return false
    }
  }

  // Quote into the first chat panel that is actually bound to a session.
  const quoteToChat = (text: string): boolean => {
    const chat = listPanels(store.getState().layout.root)
      .find(panel => panel.kind === 'chat' && typeof panel.params.sessionId === 'string')
    if (!chat) return false
    return quoteIntoSession(String(chat.params.sessionId), text)
  }

  const listPanelKinds = () => {
    const entries = ctx.slots.entriesOfSlot('novel.panel') ?? []
    return entries.map((entry: any) => {
      const options = entry.options ?? {}
      let label = options.label
      if (typeof label === 'function') {
        try { label = label() } catch { label = undefined }
      }
      return { key: String(options.key ?? ''), label: typeof label === 'string' && label ? label : String(options.key ?? '') }
    }).filter((kind: any) => kind.key !== '')
  }

  // A stable observable of the registered panel kinds, so late registrations
  // and locale changes refresh the "Add panel" menu without a layout change.
  let kindsSnapshot: Array<{ key: string; label: string }> = []
  const refreshKinds = () => {
    const next = listPanelKinds()
    const same = next.length === kindsSnapshot.length
      && next.every((kind, index) => kind.key === kindsSnapshot[index]?.key && kind.label === kindsSnapshot[index]?.label)
    if (!same) kindsSnapshot = next
  }
  const kindsSource = {
    getSnapshot: () => kindsSnapshot,
    subscribe: (listener: () => void) => {
      const offSlots = ctx.slots.subscribe('novel.panel', () => { refreshKinds(); listener() })
      const offLocale = ctx.locale.subscribe(() => { refreshKinds(); listener() })
      return () => { offSlots(); offLocale() }
    },
  }
  ctx.effect(() => {
    refreshKinds()
    return ctx.slots.subscribe('novel.panel', refreshKinds)
  }, 'novel-panel: panel kinds')

  ctx.effect(() => {
    const timer = setInterval(() => { void store.actions.refresh() }, 2000)
    return () => clearInterval(timer)
  }, 'novel-panel: revision poll')

  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: PANEL_ID,
    locale: NS,
    children: { 'novel.panel': { kind: 'keyed', scope: 'session-maybe' } },
    inject: () => ({ api: store, retainSession, pickDirectory: () => ctx.uiWorkspace.pickDirectory(), hooks: { kinds: kindsSource }, quoteToChat }),
  }, NovelStudio))

  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: PANEL_ID,
    order: 20,
    locale: NS,
    label: () => t('panel'),
  }, NovelIcon))

  ctx.slots.inject('novel.panel', () => ctx.slots.register({
    name: 'novel.panel',
    key: 'editor',
    locale: NS,
    label: () => t('editor'),
    inject: () => ({ quoteToChat }),
  }, EditorPanel))

  ctx.slots.inject('novel.panel', () => ctx.slots.register({
    name: 'novel.panel',
    key: 'outline',
    locale: NS,
    label: () => t('outline'),
  }, OutlinePanel))

  ctx.slots.inject('novel.panel', () => ctx.slots.register({
    name: 'novel.panel',
    key: 'chat',
    locale: NS,
    label: () => t('chat'),
    inject: () => ({ createSession, quoteIntoSession }),
  }, ChatPanel))

  ctx.slots.inject('novel.panel', () => ctx.slots.register({
    name: 'novel.panel',
    key: 'anchors',
    locale: NS,
    label: () => t('anchors'),
  }, AnchorsPanel))
}
