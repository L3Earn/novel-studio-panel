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
  buildBinderRows,
  collapsibleBinderIds,
  isBinderFiltering,
  type BinderFilter,
  type BinderKind,
  type BinderRow,
} from './binder.ts'
import { AI_CONFIG_LIMITS, DEFAULT_AI_CONFIG, normalizeAiConfig, type AiConfig, type CompanionAction, type CompanionMode, type SelectionAction } from './ai-config.ts'
import {
  createStudioStore,
  flatScenes,
  type StudioActions,
  type StudioState,
} from './store.ts'
import {
  addChatUsage,
  addTokenUsage,
  cacheHitPercent,
  emptyTokenUsageTotals,
  formatExactCount,
  formatTokenCount,
  usagePromptTokens,
  usageTotalTokens,
} from './usage.ts'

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
  selectedWords: '已选',
  typingSpeed: '输入速度',
  wordsPerMinute: '字/分',
  bodyWords: '正文',
  typingSpeedHint: '最近 60 秒的输入速度（字/分钟）',
  tokenUsageTotal: '总计',
  tokenUnit: 'tokens',
  tokenUsageCache: '缓存率',
  tokenUsageHint: '本项目累计 AI 用量（对话助手 + 写作助手：伴写、AI 补全、选中动作、锚点解析）。',
  tokenUsageDetailTotal: '总 token',
  tokenUsageDetailInput: '未缓存输入',
  tokenUsageDetailCacheRead: '缓存读取',
  tokenUsageDetailCacheWrite: '缓存写入',
  tokenUsageDetailOutput: '输出',
  tokenUsageDetailChat: '对话助手',
  tokenUsageDetailWorkbench: '写作助手',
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
  expandAll: '全部展开',
  collapseAll: '全部折叠',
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
  settings: 'AI 配置',
  settingsCenter: 'AI 配置中心',
  settingsIntro: '配置当前项目的 AI 提示词与参数，保存到项目目录的 .novel/ai-config.json。',
  settingsLoading: '正在读取设置…',
  settingsChatSection: '写作助手（对话）',
  settingsChatHint: 'novel-studio 专属对话的系统提示词；修改后从下一条消息起生效。对话模型由会话中的模型选择器控制。',
  aiChatPrompt: '系统提示词',
  aiChatExtra: '附加指令 / 写作风格（可选）',
  aiIncludeContext: '注入项目结构上下文',
  aiContextMaxLines: '项目上下文最大行数',
  settingsAnchorSection: 'AI 锚点解析',
  settingsAnchorHint: '在写作面板选中文字后点「添加锚点」时使用。',
  aiAnchorPrompt: '系统提示词',
  aiAnchorUserPrompt: '用户提示词模板',
  aiAnchorUserPromptHint: '用 {{passage}} 表示选中的原文；省略时原文会追加在末尾。',
  aiAnchorMaxTokens: '最大输出 tokens',
  aiAnchorPassageLimit: '原文最大字符数',
  aiAnchorProvider: '模型提供方覆盖（可选）',
  aiAnchorModel: '模型覆盖（可选）',
  aiAnchorModelHint: '留空使用宿主默认模型；两项都填写时生效。',
  resetDefaults: '恢复默认',
  aiSettingsSaved: 'AI 设置已保存。',
  aiSettingsLoadFailed: '无法读取 AI 设置。',
  aiSettingsSaveFailed: '无法保存 AI 设置。',
  loadAiConfigFailed: '读取 AI 设置失败：{error}',
  saveAiConfigFailed: '保存 AI 设置失败：{error}',
  aiComplete: 'AI 补全',
  aiCompleting: 'AI 补全中…',
  aiCompleteUndo: '撤销补全',
  aiCompleteHint: '先写一句笼统的想法，再点「AI 补全」扩写成完整提示词。',
  aiCompleteEmpty: '请先写一句笼统的指令，再点「AI 补全」。',
  aiCompleteFailed: 'AI 补全失败，请检查模型配置后重试。',
  completeAiPromptFailed: 'AI 补全失败：{error}',
  settingsSelectionSection: '写作面板 · 选中菜单',
  settingsSelectionHint: '选择文字后出现的浮动菜单。可启用/停用内置动作，并添加自定义 AI 动作（补全、润色、文风修改等）。',
  selectionShowQuote: '显示「引用到对话」',
  selectionShowAnchor: '显示「添加锚点」',
  selectionActionName: '按钮名称',
  selectionActionPrompt: 'AI 指令 / 提示词',
  selectionActionPromptPlaceholder: '描述要如何改写选中的文本…',
  selectionActionMode: '结果应用方式',
  selectionModeReplace: '替换选中文本',
  selectionModeAppend: '追加到选中文本后',
  selectionActionEnabled: '在选中菜单中显示',
  selectionActionAdd: '添加 AI 动作',
  selectionActionDelete: '删除动作',
  selectionActionMoveUp: '上移',
  selectionActionMoveDown: '下移',
  selectionActionDefaultName: '新动作',
  selectionActionDefaultPrompt: '请处理选中的文本，只输出处理后的结果，不要解释。',
  selectionActionEmpty: '还没有自定义 AI 动作。',
  selectionBusy: 'AI 处理中…',
  selectionRunFailed: 'AI 处理失败：{error}',
  selectionStale: '选区已变化，请重新选择文本后再试。',
  companion: '实时评论',
  layoutCompanion: '实时伴写模式',
  companionMode: '实时伴写',
  companionConfig: '实时伴写设置',
  settingsCompanionSection: '实时评论（伴写模式）',
  settingsTabChat: '对话助手',
  settingsTabSelection: '选中菜单',
  settingsTabCompanion: '实时伴写',
  settingsTabAnchor: '锚点解析',
  settingsCompanionHint: '写作时，段落完成后在侧边栏异步生成互动评论或整理，不抢焦点、不打断写作；仅在「实时评论」面板打开时运行。',
  companionEnabled: '启用实时评论',
  companionMinChars: '触发最少字数',
  companionMinLines: '触发最少行数（约 40 字/行估算）',
  companionDebounceMs: '停顿触发时间（毫秒）',
  companionActionName: '标签名称',
  companionActionPrompt: 'AI 指令 / 提示词',
  companionActionPromptPlaceholder: '描述要对段落给出什么反馈…',
  companionActionEnabled: '启用此评论动作',
  companionActionAdd: '添加评论动作',
  companionActionDefaultName: '新评论',
  companionActionDefaultPrompt: '请对下面这段小说文本给出简短、具体的互动反馈，不要改写原文。',
  companionActionEmpty: '还没有评论动作。',
  companionPanelEmpty: '写下一段较长的段落后，AI 会在这里给出评论或整理，不会打断写作。',
  companionPanelDisabled: '实时评论已在「AI 配置」中关闭。',
  companionPanelNoActions: '没有启用的评论动作，请在「AI 配置」中添加。',
  companionPanelThreshold: '触发：≥{chars} 字 或 ≥{lines} 行 · 停顿 {ms} 毫秒',
  companionPanelListening: '监听中',
  companionPanelPaused: '已关闭',
  companionPanelBusy: '正在分析新段落…',
  companionPanelDelete: '删除评论',
  companionRunFailed: '实时评论生成失败：{error}',
  deleteCompanionFailed: '删除评论失败：{error}',
  companionDepth: '分析模式',
  companionModeBrief: '精简模式',
  companionModeDeep: '深度模式',
  companionDepthHint: '精简模式只针对当前段落做简短、浅层的互动；深度模式会结合作品大纲、场景摘要与故事锚点做更深入的思考、联系与复盘。',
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
  selectedWords: 'Selected',
  typingSpeed: 'Typing',
  wordsPerMinute: 'words/min',
  bodyWords: 'Body',
  typingSpeedHint: 'Typing speed over the last 60 seconds (words per minute)',
  tokenUsageTotal: 'Total',
  tokenUnit: 'tokens',
  tokenUsageCache: 'Cache',
  tokenUsageHint: 'Cumulative AI usage for this project (chat assistant + writing assistant: live notes, AI completion, selection actions, anchor parsing).',
  tokenUsageDetailTotal: 'Total tokens',
  tokenUsageDetailInput: 'Uncached input',
  tokenUsageDetailCacheRead: 'Cache read',
  tokenUsageDetailCacheWrite: 'Cache write',
  tokenUsageDetailOutput: 'Output',
  tokenUsageDetailChat: 'Chat assistant',
  tokenUsageDetailWorkbench: 'Writing assistant',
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
  expandAll: 'Expand all',
  collapseAll: 'Collapse all',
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
  settings: 'AI config',
  settingsCenter: 'AI configuration',
  settingsIntro: 'Configure AI prompts and parameters for this project. Saved to .novel/ai-config.json in the project directory.',
  settingsLoading: 'Loading settings…',
  settingsChatSection: 'Writing assistant (chat)',
  settingsChatHint: 'System prompt for the novel-studio chat preset. Changes apply from the next message; the chat model is chosen by the session model picker.',
  aiChatPrompt: 'System prompt',
  aiChatExtra: 'Extra instructions / writing style (optional)',
  aiIncludeContext: 'Inject project structure context',
  aiContextMaxLines: 'Max project context lines',
  settingsAnchorSection: 'AI anchor parsing',
  settingsAnchorHint: 'Used when "Add anchor" is chosen for selected text in the Writing panel.',
  aiAnchorPrompt: 'System prompt',
  aiAnchorUserPrompt: 'User prompt template',
  aiAnchorUserPromptHint: 'Use {{passage}} for the selected passage; when omitted the passage is appended at the end.',
  aiAnchorMaxTokens: 'Max output tokens',
  aiAnchorPassageLimit: 'Max passage characters',
  aiAnchorProvider: 'Model provider override (optional)',
  aiAnchorModel: 'Model override (optional)',
  aiAnchorModelHint: 'Leave empty to use the Host default model; both fields must be filled to take effect.',
  resetDefaults: 'Restore defaults',
  aiSettingsSaved: 'AI settings saved.',
  aiSettingsLoadFailed: 'Could not load AI settings.',
  aiSettingsSaveFailed: 'Could not save AI settings.',
  loadAiConfigFailed: 'Could not load AI settings: {error}',
  saveAiConfigFailed: 'Could not save AI settings: {error}',
  aiComplete: 'AI complete',
  aiCompleting: 'Completing…',
  aiCompleteUndo: 'Undo completion',
  aiCompleteHint: 'Write a rough idea first, then choose "AI complete" to expand it into a full prompt.',
  aiCompleteEmpty: 'Write a rough instruction first, then choose "AI complete".',
  aiCompleteFailed: 'AI completion failed. Check the model configuration and try again.',
  completeAiPromptFailed: 'AI completion failed: {error}',
  settingsSelectionSection: 'Writing panel · selection menu',
  settingsSelectionHint: 'Floating menu shown after selecting text. Toggle the built-in actions and add custom AI actions (continue, polish, style rewrite, …).',
  selectionShowQuote: 'Show "Quote to chat"',
  selectionShowAnchor: 'Show "Add anchor"',
  selectionActionName: 'Button label',
  selectionActionPrompt: 'AI instruction / prompt',
  selectionActionPromptPlaceholder: 'Describe how to transform the selected text…',
  selectionActionMode: 'Apply result',
  selectionModeReplace: 'Replace selection',
  selectionModeAppend: 'Append after selection',
  selectionActionEnabled: 'Show in selection menu',
  selectionActionAdd: 'Add AI action',
  selectionActionDelete: 'Delete action',
  selectionActionMoveUp: 'Move up',
  selectionActionMoveDown: 'Move down',
  selectionActionDefaultName: 'New action',
  selectionActionDefaultPrompt: 'Process the selected text and output only the result, without explanations.',
  selectionActionEmpty: 'No custom AI actions yet.',
  selectionBusy: 'Working…',
  selectionRunFailed: 'AI action failed: {error}',
  selectionStale: 'The selection changed. Select the text again and retry.',
  companion: 'Live notes',
  layoutCompanion: 'Live notes mode',
  companionMode: 'Live notes',
  companionConfig: 'Live notes settings',
  settingsCompanionSection: 'Live comments (companion mode)',
  settingsTabChat: 'Assistant',
  settingsTabSelection: 'Selection menu',
  settingsTabCompanion: 'Live notes',
  settingsTabAnchor: 'Anchors',
  settingsCompanionHint: 'While writing, completed paragraphs are analyzed asynchronously in the sidebar as comments or summaries, without stealing focus or interrupting writing. Runs only while the Live notes panel is open.',
  companionEnabled: 'Enable live comments',
  companionMinChars: 'Minimum characters to trigger',
  companionMinLines: 'Minimum lines to trigger (about 40 chars per line)',
  companionDebounceMs: 'Pause before trigger (ms)',
  companionActionName: 'Label',
  companionActionPrompt: 'AI instruction / prompt',
  companionActionPromptPlaceholder: 'Describe what feedback the model should give on a paragraph…',
  companionActionEnabled: 'Enable this comment action',
  companionActionAdd: 'Add comment action',
  companionActionDefaultName: 'New comment',
  companionActionDefaultPrompt: 'Give brief, concrete feedback on the following passage. Do not rewrite it.',
  companionActionEmpty: 'No comment actions yet.',
  companionPanelEmpty: 'After you write a longer paragraph, AI comments or summaries appear here without interrupting your writing.',
  companionPanelDisabled: 'Live comments are disabled in AI config.',
  companionPanelNoActions: 'No comment actions are enabled. Add one in AI config.',
  companionPanelThreshold: 'Trigger: ≥{chars} chars or ≥{lines} lines · pause {ms} ms',
  companionPanelListening: 'Listening',
  companionPanelPaused: 'Off',
  companionPanelBusy: 'Analyzing new paragraph…',
  companionPanelDelete: 'Delete comment',
  companionRunFailed: 'Could not generate live comment: {error}',
  deleteCompanionFailed: 'Could not delete the comment: {error}',
  companionDepth: 'Analysis mode',
  companionModeBrief: 'Brief mode',
  companionModeDeep: 'Deep mode',
  companionDepthHint: 'Brief mode gives a quick, light reaction to the paragraph only. Deep mode also uses the work outline, scene summaries and story anchors for deeper reflection, connections and review.',
}

const BUILTIN_KINDS = ['editor', 'outline', 'chat', 'anchors', 'companion'] as const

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

const TYPING_WINDOW_MS = 60000

/** Characters per minute over the recent typing samples (60s sliding window). */
function computeTypingSpeed(samples: Array<{ at: number; chars: number }>, now: number): number {
  if (samples.length === 0) return 0
  const total = samples.reduce((sum, sample) => sum + sample.chars, 0)
  const first = samples[0]!.at
  const span = Math.max(1000, Math.min(TYPING_WINDOW_MS, now - first + 1000))
  return Math.round((total * 60000) / span)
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
    folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
    file: <><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5" /></>,
    chevronsDown: <path d="M6 8l6 6 6-6M6 14l6 6 6-6" />,
    chevronsUp: <path d="M6 16l6-6 6 6M6 10l6-6 6 6" />,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.09a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.09a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z" /></>,
    sparkles: <><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" /><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

/** Modal dialog used by project actions and confirmations. */
function Dialog({ title, children, onClose, footer, t, wide, tabs }: any) {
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
      <div className={`np-modal ${wide ? 'is-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="np-modal-head">
          <h2>{title}</h2>
          <button type="button" className="np-icon-btn" aria-label={t('close')} onClick={onClose}><Icon name="close" /></button>
        </div>
        {tabs ? <div className="np-modal-tabs">{tabs}</div> : null}
        <div className="np-modal-body">{children}</div>
        {footer ? <div className="np-modal-foot">{footer}</div> : null}
      </div>
    </div>
  )
}

/** Editor panel: follows the active scene, autosaves, detects external changes. */
function EditorPanel({ studio, t, quoteToChat, useSessions }: any) {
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
  const sessionsSnapshot = typeof useSessions === 'function' ? useSessions((snapshot: any) => snapshot) : null
  const chatUsage = useMemo(() => {
    let totals = emptyTokenUsageTotals()
    if (!sessionsSnapshot) return totals
    for (const id of state.chatSessionIds) {
      const projection = sessionsSnapshot.projectionsBySession?.[id]?.values?.tokenUsage
        ?? sessionsSnapshot.byId?.[id]?.projectionValues?.tokenUsage
      totals = addChatUsage(totals, projection)
    }
    return totals
  }, [sessionsSnapshot, state.chatSessionIds])
  const tokenUsage = useMemo(
    () => addTokenUsage(chatUsage, state.usage?.totals ?? emptyTokenUsageTotals()),
    [chatUsage, state.usage],
  )
  const [title, setTitle] = useState(scene?.title ?? '')
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)
  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>(null)
  const [runningAction, setRunningAction] = useState<string | null>(null)
  const [typingSpeed, setTypingSpeed] = useState(0)
  const typingSamplesRef = useRef<Array<{ at: number; chars: number }>>([])

  useEffect(() => {
    setTitle(scene?.title ?? '')
  }, [scene?.id, scene?.title])

  useEffect(() => {
    if (sceneId && !draft) void studio.actions.loadDraft(sceneId)
  }, [sceneId, draft === undefined])

  // The floating action menu is transient: drop it on scene change or any scroll.
  useEffect(() => {
    setMenu(null)
    setSelectionRange(null)
    typingSamplesRef.current = []
    setTypingSpeed(0)
  }, [sceneId])

  // Let the typing-speed indicator decay while the author pauses.
  useEffect(() => {
    if (typingSpeed === 0) return
    const timer = setInterval(() => {
      const now = Date.now()
      const samples = typingSamplesRef.current.filter(sample => now - sample.at <= TYPING_WINDOW_MS)
      typingSamplesRef.current = samples
      setTypingSpeed(computeTypingSpeed(samples, now))
    }, 1000)
    return () => clearInterval(timer)
  }, [typingSpeed === 0])

  useEffect(() => {
    if (!menu) return
    const hide = () => setMenu(null)
    window.addEventListener('scroll', hide, true)
    return () => window.removeEventListener('scroll', hide, true)
  }, [menu])

  // Live companion mode: arm once per scene/activation (after the draft is
  // available) so paragraphs that already existed are not analyzed retroactively.
  const companionConfig = (state.aiConfig ?? DEFAULT_AI_CONFIG).companion
  const companionOpen = listPanels(state.layout.root).some(panel => panel.kind === 'companion')
  const companionActive = companionConfig.enabled && companionOpen
  const companionArmKey = `${state.project?.path ?? ''}:${sceneId ?? ''}:${companionActive ? '1' : '0'}`
  const draftReady = draft !== undefined
  useEffect(() => {
    if (!companionActive || !sceneId || !draftReady) return
    const text = studio.getState().drafts[sceneId]?.text ?? ''
    studio.actions.armCompanion(sceneId, text)
  }, [companionArmKey, draftReady, state.aiConfig])

  // Debounced background check: never blocks typing and never moves focus.
  useEffect(() => {
    if (!companionActive || !sceneId || !draft) return
    const timer = setTimeout(() => {
      const text = studio.getState().drafts[sceneId]?.text ?? ''
      studio.actions.checkCompanion(sceneId, text)
    }, companionConfig.debounceMs)
    return () => clearTimeout(timer)
  }, [companionActive, sceneId, draft?.text, state.aiConfig])

  if (!project) return <div className="np-panel-message">{t('noProject')}</div>
  if (!sceneId || !scene) return <div className="np-panel-message">{t('noScene')}</div>
  if (!draft) return <div className="np-panel-message">{t('loading')}</div>

  const statusClass = draft.conflict ? 'is-conflict' : draft.dirty ? 'is-dirty' : ''
  const statusText = draft.saving ? t('saving') : draft.conflict ? t('conflict') : draft.dirty ? t('unsaved') : t('saved')
  const selectedText = selectionRange && selectionRange.end > selectionRange.start
    ? draft.text.slice(selectionRange.start, selectionRange.end)
    : ''
  const selectedWords = selectedText.trim() === '' ? 0 : countWords(selectedText)
  const selectionConfig = state.aiConfig?.selection ?? DEFAULT_AI_CONFIG.selection
  const menuActions = selectionConfig.actions.filter(action => action.enabled)
  const menuItemCount = (selectionConfig.showQuote ? 1 : 0) + (selectionConfig.showAnchor ? 1 : 0) + menuActions.length
  const totalTokens = usageTotalTokens(tokenUsage)
  const cacheRate = cacheHitPercent(tokenUsage.cacheReadTokens, usagePromptTokens(tokenUsage))
  const usageHint = [
    t('tokenUsageHint'),
    `${t('tokenUsageDetailTotal')}: ${formatExactCount(totalTokens)}`,
    `${t('tokenUsageDetailInput')}: ${formatExactCount(tokenUsage.inputTokens)}`,
    `${t('tokenUsageDetailCacheRead')}: ${formatExactCount(tokenUsage.cacheReadTokens)}`,
    ...(tokenUsage.cacheWriteTokens > 0
      ? [`${t('tokenUsageDetailCacheWrite')}: ${formatExactCount(tokenUsage.cacheWriteTokens)}`]
      : []),
    `${t('tokenUsageDetailOutput')}: ${formatExactCount(tokenUsage.outputTokens)}`,
    `${t('tokenUsageDetailChat')}: ${formatExactCount(usageTotalTokens(chatUsage))}`,
    `${t('tokenUsageDetailWorkbench')}: ${formatExactCount(usageTotalTokens(state.usage?.totals ?? emptyTokenUsageTotals()))}`,
  ].join('\n')

  // Track the textarea selection and place a compact, viewport-clamped menu near it.
  const syncSelection = (element: HTMLTextAreaElement, point?: { x: number; y: number }) => {
    const start = element.selectionStart
    const end = element.selectionEnd
    const selected = element.value.slice(start, end)
    if (selected.trim() === '') {
      studio.actions.clearSelection()
      setSelectionRange(null)
      setMenu(null)
      return
    }
    studio.actions.setSelection(sceneId, selected)
    setSelectionRange({ start, end })
    const rect = element.getBoundingClientRect()
    const width = 460
    const height = 16 + Math.max(1, Math.ceil(menuItemCount / 4)) * 30
    const rawX = point?.x ?? rect.left + 12
    const rawY = point?.y ?? rect.top + 10
    const x = Math.min(Math.max(8, rawX), Math.max(8, window.innerWidth - width - 8))
    const y = Math.min(Math.max(8, rawY - height - 6), Math.max(8, window.innerHeight - height - 8))
    setMenu({ x, y })
  }

  const selection = state.selection
  const anchorBusy = Boolean((state as any).anchorBusy)
  const showSelectionMenu = Boolean(
    menu && selection && selection.sceneId === sceneId && selection.text.trim() !== '' && menuItemCount > 0,
  )

  const runAction = async (action: SelectionAction) => {
    if (!selection || selection.sceneId !== sceneId || runningAction !== null || !selectionRange) return
    const range = selectionRange
    const selectedText = selection.text
    const current = studio.getState().drafts[sceneId]?.text ?? ''
    if (current.slice(range.start, range.end) !== selectedText) {
      studio.actions.setNotice(t('selectionStale'))
      setMenu(null)
      return
    }
    const before = current.slice(Math.max(0, range.start - 1500), range.start)
    const after = current.slice(range.end, range.end + 1500)
    setRunningAction(action.id)
    const result = await studio.actions.runSelectionAction(action.id, selectedText, before, after)
    setRunningAction(null)
    if (result === null) return
    const latest = studio.getState().drafts[sceneId]?.text ?? ''
    if (latest.slice(range.start, range.end) !== selectedText) {
      studio.actions.setNotice(t('selectionStale'))
      setMenu(null)
      return
    }
    const nextText = action.mode === 'append'
      ? latest.slice(0, range.end) + result + latest.slice(range.end)
      : latest.slice(0, range.start) + result + latest.slice(range.end)
    studio.actions.updateDraft(sceneId, nextText)
    studio.actions.clearSelection()
    setSelectionRange(null)
    setMenu(null)
  }

  const commitTitle = () => {
    const next = title.trim()
    if (next !== '' && next !== scene.title) void studio.actions.updateSceneMeta(sceneId, { title: next })
    else setTitle(scene.title)
  }

  return (
    <div className="np-editor">
      <div className="np-editor-usage" title={usageHint} data-novel-usage>
        <span className="np-editor-usage-total">
          {t('tokenUsageTotal')} {formatTokenCount(totalTokens)} {t('tokenUnit')}
        </span>
        <span className="np-editor-usage-cache">
          {t('tokenUsageCache')} {cacheRate === null ? '—' : `${cacheRate}%`}
        </span>
      </div>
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
        onChange={(event) => {
          const nextText = event.target.value
          const delta = nextText.length - draft.text.length
          if (delta > 0) {
            const now = Date.now()
            const samples = typingSamplesRef.current.filter(sample => now - sample.at <= TYPING_WINDOW_MS)
            samples.push({ at: now, chars: delta })
            typingSamplesRef.current = samples
            setTypingSpeed(computeTypingSpeed(samples, now))
          }
          const start = event.target.selectionStart
          const end = event.target.selectionEnd
          if (start === end) {
            setSelectionRange(null)
            studio.actions.clearSelection()
          } else {
            setSelectionRange({ start, end })
            studio.actions.setSelection(sceneId, nextText.slice(start, end))
          }
          studio.actions.updateDraft(sceneId, nextText)
        }}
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
          {selectionConfig.showQuote ? (
            <button
              type="button"
              className="np-btn"
              role="menuitem"
              disabled={runningAction !== null}
              onClick={() => {
                const ok = quoteToChat?.(selection?.text ?? '')
                if (ok === false) studio.actions.setNotice(t('quoteFailed'))
                setMenu(null)
              }}
            >{t('selectionQuote')}</button>
          ) : null}
          {selectionConfig.showAnchor ? (
            <button
              type="button"
              className="np-btn"
              role="menuitem"
              disabled={anchorBusy || runningAction !== null}
              onClick={() => {
                const text = selection?.text ?? ''
                setMenu(null)
                void (studio.actions as any).addAnchor(sceneId, text)
              }}
            >{anchorBusy ? t('anchorBusy') : t('selectionAddAnchor')}</button>
          ) : null}
          {menuActions.map(action => (
            <button
              key={action.id}
              type="button"
              className="np-btn np-selection-ai-btn"
              role="menuitem"
              disabled={runningAction !== null || anchorBusy}
              title={action.label}
              onClick={() => { void runAction(action) }}
            >{runningAction === action.id ? t('selectionBusy') : action.label}</button>
          ))}
        </div>
      ) : null}
      <div className="np-editor-foot">
        {selectedWords > 0 ? (
          <span className="np-editor-foot-selection">{t('selectedWords')} {selectedWords} {t('words')}</span>
        ) : null}
        <span className="np-editor-foot-speed" title={t('typingSpeedHint')}>{t('typingSpeed')} {typingSpeed} {t('wordsPerMinute')}</span>
        <span className="np-editor-foot-total">{t('bodyWords')} {countWords(draft.text)} {t('words')}</span>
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
  kind: BinderKind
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

function normalizeSceneStatus(status?: string): 'draft' | 'writing' | 'done' {
  return status === 'writing' || status === 'done' ? status : 'draft'
}

/** Outline panel: a Scrivener-style binder tree (project > volumes > chapters > scenes). */
function OutlinePanel({ studio, t }: any) {
  const state = useStudio(studio)
  const project = state.project
  const [menu, setMenu] = useState<OutlineMenuState | null>(null)
  const [renaming, setRenaming] = useState<RenameState | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<ConfirmDeleteState | null>(null)
  const [chapterEdit, setChapterEdit] = useState<ChapterEditState | null>(null)
  const [sceneEdit, setSceneEdit] = useState<SceneEditState | null>(null)
  const [focusedKey, setFocusedKey] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const treeRef = useRef<HTMLDivElement>(null)

  const outlineSearch = typeof state.outlineSearch === 'string' ? state.outlineSearch : ''
  const outlineFilter = typeof state.outlineFilter === 'string' ? state.outlineFilter : 'all'
  const collapsed = Array.isArray(state.collapsed) ? state.collapsed : []
  const filter = outlineFilter as BinderFilter
  const filtering = isBinderFiltering(outlineSearch, filter)

  const rows = useMemo<BinderRow[]>(
    () => project ? buildBinderRows(project, { collapsed, query: outlineSearch, filter }) : [],
    [project, collapsed, outlineSearch, filter],
  )

  useEffect(() => {
    setMenu(null)
    setRenaming(null)
    setFocusedKey(null)
  }, [project?.path])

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

  const activeKey = rows.find(row => row.kind === 'scene' && row.id === state.activeSceneId)?.key ?? null
  const rovingKey = rows.some(row => row.key === focusedKey) ? focusedKey : (activeKey ?? rows[0]?.key ?? null)

  const toggleNode = (row: BinderRow) => {
    if (filtering || !row.hasChildren) return
    studio.actions.toggleBinderCollapsed(row.id)
  }

  const activateRow = (row: BinderRow) => {
    setFocusedKey(row.key)
    if (row.kind === 'scene') {
      void studio.actions.selectScene(row.id)
      return
    }
    toggleNode(row)
  }

  const focusRowAt = (index: number) => {
    const container = treeRef.current
    if (!container) return
    const items = container.querySelectorAll<HTMLElement>('[role="treeitem"]')
    const target = items[Math.max(0, Math.min(index, items.length - 1))]
    target?.focus()
  }

  const moveFocus = (index: number) => {
    const target = rows[index]
    if (!target) return
    setFocusedKey(target.key)
    focusRowAt(index)
  }

  const openMenuAt = (x: number, y: number, kind: BinderKind, id: string) => {
    const width = 168
    const height = kind === 'chapter' ? 196 : kind === 'project' ? 112 : 176
    setMenu({
      kind,
      id,
      x: Math.min(Math.max(8, x), window.innerWidth - width - 8),
      y: Math.min(Math.max(8, y), window.innerHeight - height - 8),
    })
  }

  const openMenu = (event: any, kind: BinderKind, id: string) => {
    event.stopPropagation()
    const rect = event.currentTarget.getBoundingClientRect()
    openMenuAt(rect.left, rect.bottom + 4, kind, id)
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

  const findChapter = (id: string) => {
    for (const volume of project.outline.volumes) {
      const index = volume.chapters.findIndex(candidate => candidate.id === id)
      if (index !== -1) return { volume, chapter: volume.chapters[index]!, index }
    }
    return null
  }

  const findScene = (id: string) => {
    for (const volume of project.outline.volumes) {
      for (const chapter of volume.chapters) {
        const index = chapter.scenes.findIndex(candidate => candidate.id === id)
        if (index !== -1) return { chapter, scene: chapter.scenes[index]!, index }
      }
    }
    return null
  }

  const menuPanel = menu ? (
    <div
      ref={menuRef}
      className="np-menu"
      role="menu"
      style={{ left: menu.x, top: menu.y }}
      onPointerDown={event => event.stopPropagation()}
    >
      {menu.kind === 'project' ? (
        <>
          {menuItem(t('addVolume'), () => { void studio.actions.addVolume() })}
          {menuItem(t('expandAll'), () => { studio.actions.setBinderCollapsed([]) }, filtering)}
          {menuItem(t('collapseAll'), () => { studio.actions.setBinderCollapsed(collapsibleBinderIds(project)) }, filtering)}
        </>
      ) : menu.kind === 'volume' ? (() => {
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
      })() : menu.kind === 'chapter' ? (() => {
        const found = findChapter(menu.id)
        if (!found) return null
        const { volume, chapter, index } = found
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
      })() : (() => {
        const found = findScene(menu.id)
        if (!found) return null
        const { chapter, scene, index } = found
        return (
          <>
            {menuItem(t('rename'), () => startRename('scene', scene.id, scene.title))}
            {menuItem(t('editDetails'), () => startSceneEdit(scene))}
            {menuItem(t('moveUp'), () => { void studio.actions.moveScene(scene.id, 'up') }, index === 0)}
            {menuItem(t('moveDown'), () => { void studio.actions.moveScene(scene.id, 'down') }, index === chapter.scenes.length - 1)}
            {menuItem(t('delete'), () => setConfirmDelete({ kind: 'scene', id: scene.id, title: scene.title }), false, true)}
          </>
        )
      })()}
    </div>
  ) : null

  const handleKeyDown = (event: any, row: BinderRow, index: number) => {
    const key = event.key
    if (key === 'ArrowDown') { event.preventDefault(); moveFocus(index + 1); return }
    if (key === 'ArrowUp') { event.preventDefault(); moveFocus(index - 1); return }
    if (key === 'Home') { event.preventDefault(); moveFocus(0); return }
    if (key === 'End') { event.preventDefault(); moveFocus(rows.length - 1); return }
    if (key === 'ArrowRight') {
      event.preventDefault()
      if (!row.hasChildren) return
      if (!row.expanded) { toggleNode(row); return }
      const child = rows[index + 1]
      if (child && child.parentId === row.id) moveFocus(index + 1)
      return
    }
    if (key === 'ArrowLeft') {
      event.preventDefault()
      if (row.hasChildren && row.expanded) { toggleNode(row); return }
      if (row.parentId) {
        const parentIndex = rows.findIndex(candidate => candidate.id === row.parentId)
        if (parentIndex >= 0) moveFocus(parentIndex)
      }
      return
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault()
      activateRow(row)
      return
    }
    if (key === 'F2') {
      if (row.kind !== 'project') {
        event.preventDefault()
        startRename(row.kind, row.id, row.title)
      }
      return
    }
    if (key === 'ContextMenu') {
      event.preventDefault()
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
      openMenuAt(rect.left + 16, rect.bottom, row.kind, row.id)
    }
  }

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
          className="np-icon-btn"
          title={t('expandAll')}
          aria-label={t('expandAll')}
          disabled={filtering}
          onClick={() => { studio.actions.setBinderCollapsed([]) }}
        ><Icon name="chevronsDown" size={13} /></button>
        <button
          type="button"
          className="np-icon-btn"
          title={t('collapseAll')}
          aria-label={t('collapseAll')}
          disabled={filtering}
          onClick={() => { studio.actions.setBinderCollapsed(collapsibleBinderIds(project)) }}
        ><Icon name="chevronsUp" size={13} /></button>
        <button
          type="button"
          className="np-icon-btn"
          title={t('addVolume')}
          aria-label={t('addVolume')}
          onClick={() => { void studio.actions.addVolume() }}
        ><Icon name="plus" size={13} /></button>
      </div>
      <div className="np-binder" role="tree" aria-label={t('outline')} ref={treeRef}>
        {rows.map((row, index) => {
          const active = row.kind === 'scene' && row.id === state.activeSceneId
          const status = row.kind === 'scene' ? normalizeSceneStatus(row.status) : (row.status ? normalizeSceneStatus(row.status) : null)
          const showStatus = row.kind === 'scene' || Boolean(row.status)
          const renamingThis = renaming !== null && renaming.kind === row.kind && renaming.id === row.id
          return (
            <div
              key={row.key}
              role="treeitem"
              aria-level={row.depth + 1}
              aria-expanded={row.hasChildren ? row.expanded : undefined}
              aria-selected={active}
              tabIndex={row.key === rovingKey ? 0 : -1}
              data-binder-kind={row.kind}
              className={`np-binder-row is-${row.kind} ${active ? 'is-active' : ''}`}
              style={{ paddingLeft: `${6 + row.depth * 16}px` }}
              onClick={(event) => {
                event.stopPropagation()
                ;(event.currentTarget as HTMLElement).focus()
                activateRow(row)
              }}
              onDoubleClick={() => {
                if (row.kind !== 'project') startRename(row.kind, row.id, row.title)
              }}
              onContextMenu={(event) => {
                event.preventDefault()
                event.stopPropagation()
                setFocusedKey(row.key)
                openMenuAt(event.clientX, event.clientY, row.kind, row.id)
              }}
              onKeyDown={(event) => handleKeyDown(event, row, index)}
            >
              <span
                className={`np-binder-chevron ${row.hasChildren ? '' : 'is-empty'} ${row.hasChildren && row.expanded ? 'is-open' : ''}`}
                aria-hidden="true"
                onClick={(event) => {
                  if (!row.hasChildren) return
                  event.stopPropagation()
                  setFocusedKey(row.key)
                  toggleNode(row)
                }}
              >{row.hasChildren ? <Icon name="chevron" size={11} /> : null}</span>
              <span className={`np-binder-icon is-${row.kind === 'scene' ? 'scene' : 'folder'}`} aria-hidden="true">
                <Icon name={row.kind === 'scene' ? 'file' : 'folder'} size={14} />
              </span>
              {renaming && renamingThis
                ? renameInput(renaming.kind, renaming.id, renaming.value)
                : <span className="np-binder-title" title={row.title}>{row.title || t('unnamed')}</span>}
              {showStatus && status ? (
                <span className={`np-status-dot is-${status}`} title={statusLabel(t, row.status)} aria-hidden="true" />
              ) : null}
              {row.kind === 'volume' ? (
                <button
                  type="button"
                  className="np-icon-btn np-binder-action"
                  title={t('addChapter')}
                  aria-label={t('addChapter')}
                  onClick={(event) => { event.stopPropagation(); void studio.actions.addChapter(row.id) }}
                ><Icon name="plus" size={12} /></button>
              ) : null}
              {row.kind === 'chapter' ? (
                <button
                  type="button"
                  className="np-icon-btn np-binder-action"
                  title={t('addScene')}
                  aria-label={t('addScene')}
                  onClick={(event) => { event.stopPropagation(); void studio.actions.addScene(row.id) }}
                ><Icon name="plus" size={12} /></button>
              ) : null}
              {row.kind !== 'project' ? (
                <button
                  type="button"
                  className="np-icon-btn np-binder-more"
                  title={t('more')}
                  aria-label={t('more')}
                  onClick={event => openMenu(event, row.kind, row.id)}
                ><Icon name="more" size={12} /></button>
              ) : null}
            </div>
          )
        })}
      </div>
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

interface AiSettingsFormState {
  chat: {
    systemPrompt: string
    extraInstructions: string
    includeProjectContext: boolean
    contextMaxLines: string
  }
  anchor: {
    systemPrompt: string
    userPromptTemplate: string
    maxTokens: string
    passageLimit: string
    provider: string
    model: string
  }
  selection: {
    showQuote: boolean
    showAnchor: boolean
    actions: SelectionAction[]
  }
  companion: {
    enabled: boolean
    mode: CompanionMode
    version: number
    minChars: string
    minLines: string
    debounceMs: string
    actions: CompanionAction[]
  }
}

function toAiSettingsForm(config: AiConfig): AiSettingsFormState {
  return {
    chat: {
      systemPrompt: config.chat.systemPrompt,
      extraInstructions: config.chat.extraInstructions,
      includeProjectContext: config.chat.includeProjectContext,
      contextMaxLines: String(config.chat.contextMaxLines),
    },
    anchor: {
      systemPrompt: config.anchor.systemPrompt,
      userPromptTemplate: config.anchor.userPromptTemplate,
      maxTokens: String(config.anchor.maxTokens),
      passageLimit: String(config.anchor.passageLimit),
      provider: config.anchor.provider,
      model: config.anchor.model,
    },
    selection: {
      showQuote: config.selection.showQuote,
      showAnchor: config.selection.showAnchor,
      actions: config.selection.actions.map(action => ({ ...action })),
    },
    companion: {
      enabled: config.companion.enabled,
      mode: config.companion.mode,
      version: config.companion.version,
      minChars: String(config.companion.minChars),
      minLines: String(config.companion.minLines),
      debounceMs: String(config.companion.debounceMs),
      actions: config.companion.actions.map(action => ({ ...action })),
    },
  }
}

/** Settings center: project-level AI prompts and parameters. */
function AiSettingsDialog({ studio, t, onClose, initialTab = 'chat' }: any) {
  const [form, setForm] = useState<AiSettingsFormState | null>(null)
  const [defaults, setDefaults] = useState<AiConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [completing, setCompleting] = useState<string | null>(null)
  const [lastBefore, setLastBefore] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'chat' | 'selection' | 'companion' | 'anchor'>(initialTab)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const loaded = await studio.actions.loadAiConfig()
      if (cancelled) return
      if (loaded) {
        setForm(toAiSettingsForm(loaded.config))
        setDefaults(loaded.defaults)
      } else {
        setError(t('aiSettingsLoadFailed'))
      }
      setLoading(false)
    })()
    return () => { cancelled = true }
  }, [])

  const updateChat = (patch: Partial<AiSettingsFormState['chat']>) => {
    setForm(current => current ? { ...current, chat: { ...current.chat, ...patch } } : current)
  }
  const updateAnchor = (patch: Partial<AiSettingsFormState['anchor']>) => {
    setForm(current => current ? { ...current, anchor: { ...current.anchor, ...patch } } : current)
  }

  const updateSelection = (patch: Partial<AiSettingsFormState['selection']>) => {
    setForm(current => current ? { ...current, selection: { ...current.selection, ...patch } } : current)
  }

  const updateAction = (index: number, patch: Partial<SelectionAction>) => {
    setForm(current => current ? {
      ...current,
      selection: {
        ...current.selection,
        actions: current.selection.actions.map((action, actionIndex) =>
          actionIndex === index ? { ...action, ...patch } : action),
      },
    } : current)
  }

  const addAction = () => {
    setForm(current => {
      if (!current) return current
      const action: SelectionAction = {
        id: `action-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        label: t('selectionActionDefaultName'),
        prompt: t('selectionActionDefaultPrompt'),
        mode: 'replace',
        enabled: true,
      }
      return {
        ...current,
        selection: { ...current.selection, actions: [...current.selection.actions, action] },
      }
    })
  }

  const removeAction = (index: number) => {
    setForm(current => current ? {
      ...current,
      selection: {
        ...current.selection,
        actions: current.selection.actions.filter((_, actionIndex) => actionIndex !== index),
      },
    } : current)
  }

  const moveAction = (index: number, direction: -1 | 1) => {
    setForm(current => {
      if (!current) return current
      const target = index + direction
      if (target < 0 || target >= current.selection.actions.length) return current
      const actions = [...current.selection.actions]
      const [item] = actions.splice(index, 1)
      actions.splice(target, 0, item!)
      return { ...current, selection: { ...current.selection, actions } }
    })
  }

  const updateCompanion = (patch: Partial<AiSettingsFormState['companion']>) => {
    setForm(current => current ? { ...current, companion: { ...current.companion, ...patch } } : current)
  }

  const updateCompanionAction = (index: number, patch: Partial<CompanionAction>) => {
    setForm(current => current ? {
      ...current,
      companion: {
        ...current.companion,
        actions: current.companion.actions.map((action, actionIndex) =>
          actionIndex === index ? { ...action, ...patch } : action),
      },
    } : current)
  }

  const addCompanionAction = () => {
    setForm(current => {
      if (!current) return current
      const action: CompanionAction = {
        id: `companion-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        label: t('companionActionDefaultName'),
        prompt: t('companionActionDefaultPrompt'),
        enabled: true,
      }
      return {
        ...current,
        companion: { ...current.companion, actions: [...current.companion.actions, action] },
      }
    })
  }

  const removeCompanionAction = (index: number) => {
    setForm(current => current ? {
      ...current,
      companion: {
        ...current.companion,
        actions: current.companion.actions.filter((_, actionIndex) => actionIndex !== index),
      },
    } : current)
  }

  const moveCompanionAction = (index: number, direction: -1 | 1) => {
    setForm(current => {
      if (!current) return current
      const target = index + direction
      if (target < 0 || target >= current.companion.actions.length) return current
      const actions = [...current.companion.actions]
      const [item] = actions.splice(index, 1)
      actions.splice(target, 0, item!)
      return { ...current, companion: { ...current.companion, actions } }
    })
  }

  const completeField = async (field: string, instruction: string, apply: (text: string) => void, undoKey = field) => {
    if (!form || completing !== null) return
    if (instruction.trim() === '') {
      setError(t('aiCompleteEmpty'))
      return
    }
    setCompleting(field)
    setError(null)
    const result = await studio.actions.completeAiPrompt(field, instruction)
    setCompleting(null)
    if (result === null) {
      setError(t('aiCompleteFailed'))
      return
    }
    setLastBefore(current => ({ ...current, [undoKey]: instruction }))
    apply(result)
  }

  const promptActions = (field: string, value: string, apply: (text: string) => void, undoKey = field) => (
    <div className="np-settings-prompt-actions">
      <button
        type="button"
        className="np-btn np-ai-complete-btn"
        disabled={completing !== null || saving || value.trim() === ''}
        onClick={() => { void completeField(field, value, apply, undoKey) }}
      ><Icon name="sparkles" size={12} />{completing === field ? t('aiCompleting') : t('aiComplete')}</button>
      {lastBefore[undoKey] !== undefined ? (
        <button
          type="button"
          className="np-btn"
          disabled={completing !== null || saving}
          onClick={() => {
            const previous = lastBefore[undoKey]!
            apply(previous)
            setLastBefore(current => {
              const next = { ...current }
              delete next[undoKey]
              return next
            })
          }}
        >{t('aiCompleteUndo')}</button>
      ) : null}
      <span className="np-settings-hint">{t('aiCompleteHint')}</span>
    </div>
  )

  const save = async () => {
    if (!form || !defaults || saving) return
    setSaving(true)
    setError(null)
    const payload = normalizeAiConfig(form, defaults)
    const ok = await studio.actions.saveAiConfig(payload)
    setSaving(false)
    if (ok) {
      studio.actions.setNotice(t('aiSettingsSaved'))
      onClose()
    } else {
      setError(t('aiSettingsSaveFailed'))
    }
  }

  if (loading) {
    return (
      <Dialog t={t} title={t('settingsCenter')} onClose={onClose} wide>
        <p>{t('settingsLoading')}</p>
      </Dialog>
    )
  }
  if (!form || !defaults) {
    return (
      <Dialog
        t={t}
        title={t('settingsCenter')}
        onClose={onClose}
        wide
        footer={<button type="button" className="np-btn" onClick={onClose}>{t('close')}</button>}
      >
        <p>{error ?? t('aiSettingsLoadFailed')}</p>
      </Dialog>
    )
  }

  return (
    <Dialog
      t={t}
      title={t('settingsCenter')}
      onClose={onClose}
      wide
      tabs={(
        <div className="np-settings-tabs" role="tablist" aria-label={t('settingsCenter')}>
          {([
            ['chat', t('settingsTabChat')],
            ['selection', t('settingsTabSelection')],
            ['companion', t('settingsTabCompanion')],
            ['anchor', t('settingsTabAnchor')],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              className={`np-settings-tab ${activeTab === key ? 'is-active' : ''}`}
              onClick={() => setActiveTab(key)}
            >{label}</button>
          ))}
        </div>
      )}
      footer={(
        <>
          <button type="button" className="np-btn" disabled={completing !== null || saving} onClick={() => { setForm(toAiSettingsForm(defaults)); setError(null); setLastBefore({}) }}>{t('resetDefaults')}</button>
          <span className="np-settings-spacer" />
          <button type="button" className="np-btn" onClick={onClose}>{t('cancel')}</button>
          <button type="button" className="np-btn is-primary" disabled={saving || completing !== null} onClick={() => { void save() }}>{saving ? t('saving') : t('save')}</button>
        </>
      )}
    >
      <p className="np-settings-intro">{t('settingsIntro')}</p>
      <section className="np-settings-section" hidden={activeTab !== 'chat'}>
        <h3>{t('settingsChatSection')}</h3>
        <p className="np-settings-hint">{t('settingsChatHint')}</p>
        <label className="np-field">
          <span>{t('aiChatPrompt')}</span>
          <textarea
            className="np-detail-textarea np-settings-prompt"
            value={form.chat.systemPrompt}
            onChange={event => updateChat({ systemPrompt: event.target.value })}
          />
        </label>
        {promptActions('chat.systemPrompt', form.chat.systemPrompt, text => updateChat({ systemPrompt: text }))}
        <label className="np-field">
          <span>{t('aiChatExtra')}</span>
          <textarea
            className="np-detail-textarea"
            value={form.chat.extraInstructions}
            onChange={event => updateChat({ extraInstructions: event.target.value })}
          />
        </label>
        {promptActions('chat.extraInstructions', form.chat.extraInstructions, text => updateChat({ extraInstructions: text }))}
        <label className="np-checkbox-row">
          <input
            type="checkbox"
            checked={form.chat.includeProjectContext}
            onChange={event => updateChat({ includeProjectContext: event.target.checked })}
          />
          <span>{t('aiIncludeContext')}</span>
        </label>
        <label className="np-field">
          <span>{t('aiContextMaxLines')}</span>
          <input
            type="number"
            min={AI_CONFIG_LIMITS.contextMaxLines.min}
            max={AI_CONFIG_LIMITS.contextMaxLines.max}
            value={form.chat.contextMaxLines}
            onChange={event => updateChat({ contextMaxLines: event.target.value })}
          />
        </label>
      </section>
      <section className="np-settings-section" hidden={activeTab !== 'selection'}>
        <h3>{t('settingsSelectionSection')}</h3>
        <p className="np-settings-hint">{t('settingsSelectionHint')}</p>
        <div className="np-settings-checks">
          <label className="np-checkbox-row">
            <input
              type="checkbox"
              checked={form.selection.showQuote}
              onChange={event => updateSelection({ showQuote: event.target.checked })}
            />
            <span>{t('selectionShowQuote')}</span>
          </label>
          <label className="np-checkbox-row">
            <input
              type="checkbox"
              checked={form.selection.showAnchor}
              onChange={event => updateSelection({ showAnchor: event.target.checked })}
            />
            <span>{t('selectionShowAnchor')}</span>
          </label>
        </div>
        {form.selection.actions.length === 0 ? <p className="np-settings-hint">{t('selectionActionEmpty')}</p> : null}
        {form.selection.actions.map((action, index) => (
          <div key={action.id} className="np-selection-action-card">
            <div className="np-selection-action-head">
              <label className="np-checkbox-row">
                <input
                  type="checkbox"
                  checked={action.enabled}
                  onChange={event => updateAction(index, { enabled: event.target.checked })}
                />
                <span>{t('selectionActionEnabled')}</span>
              </label>
              <span className="np-settings-spacer" />
              <button
                type="button"
                className="np-icon-btn"
                title={t('selectionActionMoveUp')}
                aria-label={t('selectionActionMoveUp')}
                disabled={index === 0}
                onClick={() => moveAction(index, -1)}
              ><Icon name="chevronsUp" size={12} /></button>
              <button
                type="button"
                className="np-icon-btn"
                title={t('selectionActionMoveDown')}
                aria-label={t('selectionActionMoveDown')}
                disabled={index === form.selection.actions.length - 1}
                onClick={() => moveAction(index, 1)}
              ><Icon name="chevronsDown" size={12} /></button>
              <button
                type="button"
                className="np-icon-btn"
                title={t('selectionActionDelete')}
                aria-label={t('selectionActionDelete')}
                onClick={() => removeAction(index)}
              ><Icon name="close" size={12} /></button>
            </div>
            <div className="np-settings-grid">
              <label className="np-field">
                <span>{t('selectionActionName')}</span>
                <input
                  value={action.label}
                  onChange={event => updateAction(index, { label: event.target.value })}
                />
              </label>
              <label className="np-field">
                <span>{t('selectionActionMode')}</span>
                <select
                  value={action.mode}
                  onChange={event => updateAction(index, { mode: event.target.value === 'append' ? 'append' : 'replace' })}
                >
                  <option value="replace">{t('selectionModeReplace')}</option>
                  <option value="append">{t('selectionModeAppend')}</option>
                </select>
              </label>
            </div>
            <label className="np-field">
              <span>{t('selectionActionPrompt')}</span>
              <textarea
                className="np-detail-textarea"
                value={action.prompt}
                placeholder={t('selectionActionPromptPlaceholder')}
                onChange={event => updateAction(index, { prompt: event.target.value })}
              />
            </label>
            {promptActions('selectionAction.prompt', action.prompt, text => updateAction(index, { prompt: text }), `selectionAction:${action.id}`)}
          </div>
        ))}
        <div>
          <button type="button" className="np-btn" disabled={completing !== null || saving} onClick={addAction}>
            <Icon name="plus" size={12} />{t('selectionActionAdd')}
          </button>
        </div>
      </section>
      <section className="np-settings-section" hidden={activeTab !== 'companion'}>
        <h3>{t('settingsCompanionSection')}</h3>
        <p className="np-settings-hint">{t('settingsCompanionHint')}</p>
        <label className="np-checkbox-row">
          <input
            type="checkbox"
            checked={form.companion.enabled}
            onChange={event => updateCompanion({ enabled: event.target.checked })}
          />
          <span>{t('companionEnabled')}</span>
        </label>
        <label className="np-field">
          <span>{t('companionDepth')}</span>
          <select
            value={form.companion.mode}
            onChange={event => updateCompanion({ mode: event.target.value === 'deep' ? 'deep' : 'brief' })}
          >
            <option value="brief">{t('companionModeBrief')}</option>
            <option value="deep">{t('companionModeDeep')}</option>
          </select>
        </label>
        <p className="np-settings-hint">{t('companionDepthHint')}</p>
        <div className="np-settings-grid">
          <label className="np-field">
            <span>{t('companionMinChars')}</span>
            <input
              type="number"
              min={AI_CONFIG_LIMITS.companionMinChars.min}
              max={AI_CONFIG_LIMITS.companionMinChars.max}
              value={form.companion.minChars}
              onChange={event => updateCompanion({ minChars: event.target.value })}
            />
          </label>
          <label className="np-field">
            <span>{t('companionMinLines')}</span>
            <input
              type="number"
              min={AI_CONFIG_LIMITS.companionMinLines.min}
              max={AI_CONFIG_LIMITS.companionMinLines.max}
              value={form.companion.minLines}
              onChange={event => updateCompanion({ minLines: event.target.value })}
            />
          </label>
        </div>
        <label className="np-field">
          <span>{t('companionDebounceMs')}</span>
          <input
            type="number"
            min={AI_CONFIG_LIMITS.companionDebounceMs.min}
            max={AI_CONFIG_LIMITS.companionDebounceMs.max}
            value={form.companion.debounceMs}
            onChange={event => updateCompanion({ debounceMs: event.target.value })}
          />
        </label>
        {form.companion.actions.length === 0 ? <p className="np-settings-hint">{t('companionActionEmpty')}</p> : null}
        {form.companion.actions.map((action, index) => (
          <div key={action.id} className="np-companion-action-card">
            <div className="np-selection-action-head">
              <label className="np-checkbox-row">
                <input
                  type="checkbox"
                  checked={action.enabled}
                  onChange={event => updateCompanionAction(index, { enabled: event.target.checked })}
                />
                <span>{t('companionActionEnabled')}</span>
              </label>
              <span className="np-settings-spacer" />
              <button type="button" className="np-icon-btn" title={t('selectionActionMoveUp')} aria-label={t('selectionActionMoveUp')} disabled={index === 0} onClick={() => moveCompanionAction(index, -1)}><Icon name="chevronsUp" size={12} /></button>
              <button type="button" className="np-icon-btn" title={t('selectionActionMoveDown')} aria-label={t('selectionActionMoveDown')} disabled={index === form.companion.actions.length - 1} onClick={() => moveCompanionAction(index, 1)}><Icon name="chevronsDown" size={12} /></button>
              <button type="button" className="np-icon-btn" title={t('selectionActionDelete')} aria-label={t('selectionActionDelete')} onClick={() => removeCompanionAction(index)}><Icon name="close" size={12} /></button>
            </div>
            <label className="np-field">
              <span>{t('companionActionName')}</span>
              <input value={action.label} onChange={event => updateCompanionAction(index, { label: event.target.value })} />
            </label>
            <label className="np-field">
              <span>{t('companionActionPrompt')}</span>
              <textarea
                className="np-detail-textarea"
                value={action.prompt}
                placeholder={t('companionActionPromptPlaceholder')}
                onChange={event => updateCompanionAction(index, { prompt: event.target.value })}
              />
            </label>
            {promptActions('companionAction.prompt', action.prompt, text => updateCompanionAction(index, { prompt: text }), `companionAction:${action.id}`)}
          </div>
        ))}
        <div>
          <button type="button" className="np-btn" disabled={completing !== null || saving} onClick={addCompanionAction}>
            <Icon name="plus" size={12} />{t('companionActionAdd')}
          </button>
        </div>
      </section>
      <section className="np-settings-section" hidden={activeTab !== 'anchor'}>
        <h3>{t('settingsAnchorSection')}</h3>
        <p className="np-settings-hint">{t('settingsAnchorHint')}</p>
        <label className="np-field">
          <span>{t('aiAnchorPrompt')}</span>
          <textarea
            className="np-detail-textarea np-settings-prompt"
            value={form.anchor.systemPrompt}
            onChange={event => updateAnchor({ systemPrompt: event.target.value })}
          />
        </label>
        {promptActions('anchor.systemPrompt', form.anchor.systemPrompt, text => updateAnchor({ systemPrompt: text }))}
        <label className="np-field">
          <span>{t('aiAnchorUserPrompt')}</span>
          <textarea
            className="np-detail-textarea"
            value={form.anchor.userPromptTemplate}
            onChange={event => updateAnchor({ userPromptTemplate: event.target.value })}
          />
          <small className="np-settings-hint">{t('aiAnchorUserPromptHint')}</small>
        </label>
        {promptActions('anchor.userPromptTemplate', form.anchor.userPromptTemplate, text => updateAnchor({ userPromptTemplate: text }))}
        <div className="np-settings-grid">
          <label className="np-field">
            <span>{t('aiAnchorMaxTokens')}</span>
            <input
              type="number"
              min={AI_CONFIG_LIMITS.maxTokens.min}
              max={AI_CONFIG_LIMITS.maxTokens.max}
              value={form.anchor.maxTokens}
              onChange={event => updateAnchor({ maxTokens: event.target.value })}
            />
          </label>
          <label className="np-field">
            <span>{t('aiAnchorPassageLimit')}</span>
            <input
              type="number"
              min={AI_CONFIG_LIMITS.passageLimit.min}
              max={AI_CONFIG_LIMITS.passageLimit.max}
              value={form.anchor.passageLimit}
              onChange={event => updateAnchor({ passageLimit: event.target.value })}
            />
          </label>
        </div>
        <div className="np-settings-grid">
          <label className="np-field">
            <span>{t('aiAnchorProvider')}</span>
            <input
              value={form.anchor.provider}
              onChange={event => updateAnchor({ provider: event.target.value })}
            />
          </label>
          <label className="np-field">
            <span>{t('aiAnchorModel')}</span>
            <input
              value={form.anchor.model}
              onChange={event => updateAnchor({ model: event.target.value })}
            />
          </label>
        </div>
        <small className="np-settings-hint">{t('aiAnchorModelHint')}</small>
      </section>
      {error ? <p className="np-settings-error" role="alert">{error}</p> : null}
    </Dialog>
  )
}

function formatCompanionTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

/** Live notes panel: background comments on completed paragraphs, never steals focus. */
function CompanionPanel({ studio, t }: any) {
  const state = useStudio(studio)
  const project = state.project
  const sceneId = state.activeSceneId
  const config = (state.aiConfig ?? DEFAULT_AI_CONFIG).companion

  useEffect(() => {
    if (project?.path) void studio.actions.loadCompanionComments()
  }, [project?.path])

  if (!project) return <div className="np-panel-message">{t('noProject')}</div>
  const comments = state.companionComments
    .filter(comment => comment.sceneId === sceneId)
    .slice()
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  const enabledActions = config.actions.filter(action => action.enabled)
  const threshold = t('companionPanelThreshold')
    .replace('{chars}', String(config.minChars))
    .replace('{lines}', String(config.minLines))
    .replace('{ms}', String(config.debounceMs))
  const live = config.enabled && enabledActions.length > 0

  return (
    <div className="np-companion">
      <div className="np-companion-head">
        <span className={`np-companion-status ${live ? 'is-live' : ''}`}>
          {config.enabled ? t('companionPanelListening') : t('companionPanelPaused')}
        </span>
        <span className="np-companion-mode">{config.mode === 'deep' ? t('companionModeDeep') : t('companionModeBrief')}</span>
        <span className="np-companion-threshold">{threshold}</span>
        {state.companionBusy ? <span className="np-companion-busy">{t('companionPanelBusy')}</span> : null}
      </div>
      {!config.enabled ? <div className="np-companion-hint">{t('companionPanelDisabled')}</div> : null}
      {config.enabled && enabledActions.length === 0
        ? <div className="np-companion-hint">{t('companionPanelNoActions')}</div>
        : null}
      {comments.length === 0 ? (
        <div className="np-companion-empty">{t('companionPanelEmpty')}</div>
      ) : (
        <div className="np-companion-list">
          {comments.map(comment => (
            <article key={comment.id} className="np-companion-card">
              <div className="np-companion-card-head">
                <span className="np-companion-action">{comment.actionLabel}</span>
                <span className="np-companion-time">{formatCompanionTime(comment.createdAt)}</span>
                <button
                  type="button"
                  className="np-icon-btn"
                  title={t('companionPanelDelete')}
                  aria-label={t('companionPanelDelete')}
                  onClick={() => { void studio.actions.deleteCompanionComment(comment.id) }}
                ><Icon name="close" size={12} /></button>
              </div>
              <blockquote className="np-companion-paragraph" title={comment.paragraph}>{comment.paragraph}</blockquote>
              <p className="np-companion-text">{comment.text}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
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
  const companionMode = state.aiConfig.companion.enabled
    && listPanels(state.layout.root).some(panel => panel.kind === 'companion')
  const workspaces = useWorkspaces((snapshot: any) => snapshot.items)
  const listedKinds = useKinds((kinds: Array<{ key: string; label: string }>) => kinds)
  const [pathInput, setPathInput] = useState('')
  const [titleInput, setTitleInput] = useState('')
  const [dialog, setDialog] = useState<'open' | 'new' | null>(null)
  const [settingsTab, setSettingsTab] = useState<'chat' | 'selection' | 'companion' | 'anchor' | null>(null)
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
          {state.project ? (
            <button
              type="button"
              className="np-btn np-settings-btn"
              title={t('settingsCenter')}
              onClick={() => setSettingsTab('chat')}
            ><Icon name="settings" size={12} />{t('settings')}</button>
          ) : null}
          {state.project ? (
            <span className="np-companion-controls">
              <button
                type="button"
                className={`np-btn np-companion-toggle ${companionMode ? 'is-active' : ''}`}
                title={t('layoutCompanion')}
                aria-label={t('companionMode')}
                aria-pressed={companionMode}
                onClick={() => { void api.actions.setCompanionMode(!companionMode) }}
              ><Icon name="sparkles" size={12} />{t('companionMode')}</button>
              <button
                type="button"
                className="np-icon-btn np-companion-config-btn"
                title={t('companionConfig')}
                aria-label={t('companionConfig')}
                onClick={() => setSettingsTab('companion')}
              ><Icon name="settings" size={12} /></button>
            </span>
          ) : null}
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
      {settingsTab && state.project ? (
        <AiSettingsDialog studio={api} t={t} initialTab={settingsTab} onClose={() => setSettingsTab(null)} />
      ) : null}
      {drag && dragPanel ? (
        <div className="np-drag-ghost" style={{ left: drag.x + 14, top: drag.y + 14 }}>
          {panelTitle(dragPanel, t)}
        </div>
      ) : null}
    </div>
  )
}

export const inject = ['slots', 'locale', 'sessions', 'connection']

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
    inject: () => ({
      api: store,
      retainSession,
      pickDirectory: async () => {
        const uiWorkspace = ctx.get('uiWorkspace')
        return uiWorkspace ? await uiWorkspace.pickDirectory() : null
      },
      hooks: { kinds: kindsSource },
      quoteToChat,
    }),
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

  ctx.slots.inject('novel.panel', () => ctx.slots.register({
    name: 'novel.panel',
    key: 'companion',
    locale: NS,
    label: () => t('companion'),
  }, CompanionPanel))
}
