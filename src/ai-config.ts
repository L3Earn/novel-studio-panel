/**
 * Project-level AI configuration shared by the Host, the preset plugin and the
 * browser client. Pure data only: no Node imports, safe to bundle into the
 * client. The Host persists it to `.novel/ai-config.json`.
 */

export const AI_CONFIG_FILE = '.novel/ai-config.json'

export interface ChatAiConfig {
  /** System prompt / persona for the Novel Studio assistant. */
  systemPrompt: string
  /** Extra instructions appended after the persona. */
  extraInstructions: string
  /** Inject the generated project structure context into the system prompt. */
  includeProjectContext: boolean
  /** Maximum lines of the generated project structure context. */
  contextMaxLines: number
}

export interface AnchorAiConfig {
  /** System prompt for story-coordinate extraction. */
  systemPrompt: string
  /** User prompt template; `{{passage}}` is replaced with the selected passage. */
  userPromptTemplate: string
  /** Maximum output tokens for the auxiliary completion. */
  maxTokens: number
  /** Maximum characters of the passage sent to the model. */
  passageLimit: number
  /** Optional model route override; empty strings use the Host default route. */
  provider: string
  model: string
}

export interface AiConfig {
  chat: ChatAiConfig
  anchor: AnchorAiConfig
  selection: SelectionMenuConfig
  companion: CompanionConfig
}

export type SelectionActionMode = 'replace' | 'append'

export interface SelectionAction {
  id: string
  /** Button label shown in the writing panel's selection menu. */
  label: string
  /** Instruction sent to the model as the system prompt. */
  prompt: string
  /** Whether the result replaces the selection or is inserted after it. */
  mode: SelectionActionMode
  enabled: boolean
}

export interface SelectionMenuConfig {
  /** Show the built-in "Quote to chat" action. */
  showQuote: boolean
  /** Show the built-in "Add anchor" action. */
  showAnchor: boolean
  actions: SelectionAction[]
}

export const SELECTION_ACTION_LIMIT = 12

export interface CompanionAction {
  id: string
  /** Label shown on the comment card (for example Comment or Organize). */
  label: string
  /** Instruction sent to the model as the system prompt. */
  prompt: string
  enabled: boolean
}

export type CompanionMode = 'brief' | 'deep'

export interface CompanionConfig {
  /** Run background commentary while the companion panel is open. */
  enabled: boolean
  /** Brief reactions by default; deep mode also injects the work context for deeper reflection. */
  mode: CompanionMode
  /** Config schema version used to migrate older saved configs once. */
  version: number
  /** Analyze a completed paragraph once it has at least this many characters. */
  minChars: number
  /** ...or once it spans at least this many estimated lines (about 40 chars per line). */
  minLines: number
  /** Wait this long after typing stops before analyzing the paragraph. */
  debounceMs: number
  actions: CompanionAction[]
}

export const COMPANION_ACTION_LIMIT = 10
export const COMPANION_CONFIG_VERSION = 2

export const AI_CONFIG_LIMITS = {
  maxTokens: { min: 64, max: 8192, default: 800 },
  passageLimit: { min: 200, max: 20000, default: 6000 },
  contextMaxLines: { min: 20, max: 400, default: 120 },
  companionMinChars: { min: 10, max: 2000, default: 30 },
  companionMinLines: { min: 1, max: 50, default: 3 },
  companionDebounceMs: { min: 300, max: 10000, default: 1200 },
} as const

export const DEFAULT_CHAT_SYSTEM_PROMPT = [
  'You are the writing assistant inside Novel Studio. You help the author plan, draft, and revise a long novel.',
  'Use novel_read to inspect the project, outline, stats, or a scene, and novel_update to change scenes and chapters.',
  'These are your only tools. Stay focused on the novel: discuss story, characters, structure, and prose, and make edits through the novel tools when the author asks.',
].join('\n')

export const DEFAULT_ANCHOR_SYSTEM_PROMPT = [
  'You extract story coordinates from a passage of a novel.',
  'Respond with ONLY a strict JSON object and no markdown, prose or explanation.',
  'Use the same language as the passage.',
  'Keys: summary (one sentence), characters (array of names), location (string),',
  'storyTime (string), plotFunction (string, e.g. setup, turning point, climax, resolution, transition),',
  'emotion (string), tags (array of short tags).',
].join(' ')

export const DEFAULT_ANCHOR_USER_PROMPT = 'Extract the story coordinates of this passage:\n\n{{passage}}'

export const DEFAULT_SELECTION_ACTION_PROMPT = '请处理选中的文本，只输出处理后的结果，不要解释。'

export const DEFAULT_SELECTION_ACTIONS: SelectionAction[] = [
  {
    id: 'continue',
    label: '补全',
    prompt: '根据上下文续写选中的段落，保持人物、情节、语气和文风一致。只输出续写的内容，不要重复原文，不要解释。',
    mode: 'append',
    enabled: true,
  },
  {
    id: 'polish',
    label: '润色',
    prompt: '润色选中的小说文本：保留原意、情节和人物关系，改善用词、句式、节奏与画面感，使表达更流畅自然。只输出润色后的文本，不要解释。',
    mode: 'replace',
    enabled: true,
  },
  {
    id: 'style',
    label: '文风修改',
    prompt: '改写选中的小说文本，使文风更冷峻克制、简洁有力：多用短句和具体动作，少用形容词和直接抒情，保留原意与人物关系。只输出改写后的文本，不要解释。',
    mode: 'replace',
    enabled: true,
  },
]

export const DEFAULT_COMPANION_ACTION_PROMPT = '请对下面这段小说文本给出简短、具体的互动反馈，不要改写原文，不要解释你的任务。'

/** Role actions added in companion config version 2; merged into older saved configs once. */
export const COMPANION_ROLE_ACTIONS: CompanionAction[] = [
  {
    id: 'roast',
    label: '吐槽',
    prompt: '你是一个嘴毒但善意的吐槽役。请对下面这段小说文本进行轻松、犀利的吐槽：指出离谱、尴尬、老套或逻辑不太通顺的地方，可以幽默一点，但不要人身攻击，也不要改写原文。',
    enabled: true,
  },
  {
    id: 'foil',
    label: '捧哏',
    prompt: '你是一个擅长捧哏的搭档。请对下面这段小说文本给出热情、捧场的回应：肯定写得好的地方，顺着作者的思路补充一两句反应或追问，像相声里的捧哏一样接住作者抛出的梗，不要改写原文。',
    enabled: true,
  },
  {
    id: 'jester',
    label: '古灵精怪的逗哏',
    prompt: '你是一个古灵精怪、脑洞很大的逗哏。请对下面这段小说文本给出活泼有趣的即兴反应：用奇思妙想、俏皮话或出人意料的角度点评情节和人物，可以提出好玩的小点子，但不要改写原文，保持轻松。',
    enabled: true,
  },
]

export const DEFAULT_COMPANION_ACTIONS: CompanionAction[] = [
  {
    id: 'comment',
    label: '评论',
    prompt: '阅读下面这段小说文本，以编辑和读者的角度给出简短、具体的互动评论：指出写得好的地方、可能的问题（逻辑、节奏、人物、用词等）以及可选的改进建议。不要改写原文，不要使用 Markdown 标题，控制在 3 条以内。',
    enabled: true,
  },
  {
    id: 'organize',
    label: '整理',
    prompt: '整理下面这段小说文本：用简洁的要点概括这一段发生了什么（人物、动作、关键信息、情绪变化、伏笔或与上下文的衔接），便于作者快速回顾。不要改写原文。',
    enabled: true,
  },
  ...COMPANION_ROLE_ACTIONS.map(action => ({ ...action })),
]

export const DEFAULT_AI_CONFIG: AiConfig = {
  chat: {
    systemPrompt: DEFAULT_CHAT_SYSTEM_PROMPT,
    extraInstructions: '',
    includeProjectContext: true,
    contextMaxLines: AI_CONFIG_LIMITS.contextMaxLines.default,
  },
  anchor: {
    systemPrompt: DEFAULT_ANCHOR_SYSTEM_PROMPT,
    userPromptTemplate: DEFAULT_ANCHOR_USER_PROMPT,
    maxTokens: AI_CONFIG_LIMITS.maxTokens.default,
    passageLimit: AI_CONFIG_LIMITS.passageLimit.default,
    provider: '',
    model: '',
  },
  selection: {
    showQuote: true,
    showAnchor: true,
    actions: DEFAULT_SELECTION_ACTIONS.map(action => ({ ...action })),
  },
  companion: {
    enabled: true,
    mode: 'brief',
    version: COMPANION_CONFIG_VERSION,
    minChars: AI_CONFIG_LIMITS.companionMinChars.default,
    minLines: AI_CONFIG_LIMITS.companionMinLines.default,
    debounceMs: AI_CONFIG_LIMITS.companionDebounceMs.default,
    actions: DEFAULT_COMPANION_ACTIONS.map(action => ({ ...action })),
  },
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : {}
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined
}

function promptOr(value: unknown, fallback: string): string {
  const candidate = text(value)
  return candidate !== undefined && candidate.trim() !== '' ? candidate : fallback
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const number = typeof value === 'number'
    ? value
    : typeof value === 'string' && value.trim() !== ''
      ? Number(value)
      : Number.NaN
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, Math.round(number)))
}

/**
 * Merge an untrusted/partial config over a base config (defaults by default).
 * Missing or blank prompts fall back to the base; numbers are clamped.
 */
export function normalizeAiConfig(raw: unknown, base: AiConfig = DEFAULT_AI_CONFIG): AiConfig {
  const record = asRecord(raw)
  const chat = asRecord(record.chat)
  const anchor = asRecord(record.anchor)
  const selection = asRecord(record.selection)
  const companion = asRecord(record.companion)
  const rawActions: unknown[] = Array.isArray(selection.actions) ? selection.actions : base.selection.actions
  const seen = new Set<string>()
  const actions = rawActions
    .slice(0, SELECTION_ACTION_LIMIT)
    .map((item, index) => normalizeSelectionAction(item, index, seen))
  const companionVersion = typeof companion.version === 'number' ? companion.version : 1
  let rawCompanionActions: unknown[] = Array.isArray(companion.actions) ? companion.actions : base.companion.actions
  if (Array.isArray(companion.actions) && companionVersion < COMPANION_CONFIG_VERSION) {
    const existingIds = new Set(
      rawCompanionActions
        .map(item => text(asRecord(item).id))
        .filter((id): id is string => typeof id === 'string' && id !== ''),
    )
    for (const role of COMPANION_ROLE_ACTIONS) {
      if (!existingIds.has(role.id)) rawCompanionActions = [...rawCompanionActions, { ...role }]
    }
  }
  const companionSeen = new Set<string>()
  const companionActions = rawCompanionActions
    .slice(0, COMPANION_ACTION_LIMIT)
    .map((item, index) => normalizeCompanionAction(item, index, companionSeen))
  return {
    chat: {
      systemPrompt: promptOr(chat.systemPrompt, base.chat.systemPrompt),
      extraInstructions: text(chat.extraInstructions) ?? base.chat.extraInstructions,
      includeProjectContext: typeof chat.includeProjectContext === 'boolean'
        ? chat.includeProjectContext
        : base.chat.includeProjectContext,
      contextMaxLines: clampInt(
        chat.contextMaxLines,
        base.chat.contextMaxLines,
        AI_CONFIG_LIMITS.contextMaxLines.min,
        AI_CONFIG_LIMITS.contextMaxLines.max,
      ),
    },
    anchor: {
      systemPrompt: promptOr(anchor.systemPrompt, base.anchor.systemPrompt),
      userPromptTemplate: promptOr(anchor.userPromptTemplate, base.anchor.userPromptTemplate),
      maxTokens: clampInt(anchor.maxTokens, base.anchor.maxTokens, AI_CONFIG_LIMITS.maxTokens.min, AI_CONFIG_LIMITS.maxTokens.max),
      passageLimit: clampInt(anchor.passageLimit, base.anchor.passageLimit, AI_CONFIG_LIMITS.passageLimit.min, AI_CONFIG_LIMITS.passageLimit.max),
      provider: text(anchor.provider)?.trim() ?? base.anchor.provider,
      model: text(anchor.model)?.trim() ?? base.anchor.model,
    },
    selection: {
      showQuote: typeof selection.showQuote === 'boolean' ? selection.showQuote : base.selection.showQuote,
      showAnchor: typeof selection.showAnchor === 'boolean' ? selection.showAnchor : base.selection.showAnchor,
      actions,
    },
    companion: {
      enabled: typeof companion.enabled === 'boolean' ? companion.enabled : base.companion.enabled,
      mode: companion.mode === 'deep' ? 'deep' : companion.mode === 'brief' ? 'brief' : base.companion.mode,
      version: COMPANION_CONFIG_VERSION,
      minChars: clampInt(companion.minChars, base.companion.minChars, AI_CONFIG_LIMITS.companionMinChars.min, AI_CONFIG_LIMITS.companionMinChars.max),
      minLines: clampInt(companion.minLines, base.companion.minLines, AI_CONFIG_LIMITS.companionMinLines.min, AI_CONFIG_LIMITS.companionMinLines.max),
      debounceMs: clampInt(companion.debounceMs, base.companion.debounceMs, AI_CONFIG_LIMITS.companionDebounceMs.min, AI_CONFIG_LIMITS.companionDebounceMs.max),
      actions: companionActions,
    },
  }
}

function normalizeSelectionAction(raw: unknown, index: number, seen: Set<string>): SelectionAction {
  const record = asRecord(raw)
  const rawId = text(record.id)?.trim() ?? ''
  const baseAction = DEFAULT_SELECTION_ACTIONS.find(action => action.id === rawId) ?? null
  let id = rawId
  if (id === '' || seen.has(id)) id = `action-${index + 1}`
  while (seen.has(id)) id = `${id}-${index + 1}`
  seen.add(id)
  const label = text(record.label)?.trim()
  const prompt = text(record.prompt)
  const mode = record.mode === 'append' || record.mode === 'replace'
    ? record.mode
    : baseAction?.mode ?? 'replace'
  return {
    id: id.slice(0, 60),
    label: (label !== undefined && label !== '' ? label : baseAction?.label ?? 'AI 动作').slice(0, 40),
    prompt: prompt !== undefined && prompt.trim() !== ''
      ? prompt.slice(0, 4000)
      : baseAction?.prompt ?? DEFAULT_SELECTION_ACTION_PROMPT,
    mode,
    enabled: typeof record.enabled === 'boolean' ? record.enabled : baseAction?.enabled ?? true,
  }
}

function normalizeCompanionAction(raw: unknown, index: number, seen: Set<string>): CompanionAction {
  const record = asRecord(raw)
  const rawId = text(record.id)?.trim() ?? ''
  const baseAction = DEFAULT_COMPANION_ACTIONS.find(action => action.id === rawId) ?? null
  let id = rawId
  if (id === '' || seen.has(id)) id = `companion-${index + 1}`
  while (seen.has(id)) id = `${id}-${index + 1}`
  seen.add(id)
  const label = text(record.label)?.trim()
  const prompt = text(record.prompt)
  return {
    id: id.slice(0, 60),
    label: (label !== undefined && label !== '' ? label : baseAction?.label ?? 'AI 评论').slice(0, 40),
    prompt: prompt !== undefined && prompt.trim() !== ''
      ? prompt.slice(0, 4000)
      : baseAction?.prompt ?? DEFAULT_COMPANION_ACTION_PROMPT,
    enabled: typeof record.enabled === 'boolean' ? record.enabled : baseAction?.enabled ?? true,
  }
}

/** Fill `{{passage}}` in the anchor user prompt; append the passage when absent. */
export function renderAnchorUserPrompt(template: string, passage: string): string {
  if (template.includes('{{passage}}')) return template.split('{{passage}}').join(passage)
  return `${template.trimEnd()}\n\n${passage}`
}
