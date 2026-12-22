/**
 * Host half of the Novel Panel bundle.
 *
 * The project lives on disk. This plugin exposes one operation layer to two
 * callers: the workbench UI through the `/novel` RPC channel, and the agent
 * through the `novel_read` / `novel_update` tools.
 */
import os from 'node:os'
import path from 'node:path'
import {
  NovelError,
  addAnchor,
  addChatSession,
  addChapter,
  addCompanionComment,
  addScene,
  addVolume,
  createProject,
  deleteAnchor,
  deleteChapter,
  deleteCompanionComment,
  deleteScene,
  deleteVolume,
  isNovelProject,
  listAnchors,
  listChatSessions,
  listCompanionComments,
  moveChapter,
  moveScene,
  moveVolume,
  projectRevision,
  projectView,
  readAiConfig,
  readMeta,
  readOutline,
  readProjectUsage,
  readScene,
  recordProjectUsage,
  updateAnchor,
  updateChapter,
  updateScene,
  updateVolume,
  writeAiConfig,
  writeScene,
} from './core.ts'
import type { Anchor, AnchorPatch, ChapterPatch, ProjectView, ScenePatch, VolumePatch } from './core.ts'
import { DEFAULT_AI_CONFIG, renderAnchorUserPrompt } from './ai-config.ts'
import type { CompanionAction, CompanionMode, SelectionAction } from './ai-config.ts'
import type { TokenUsageTotals, UsageFeature } from './usage.ts'

const CHANNEL = '/novel'

// Only tools and connection are required. llm, agentDefaultModel and
// workingDirectory are looked up with ctx.get at call time so the plugin also
// loads in profiles that do not provide them (anchor parsing then degrades to
// a failed anchor instead of blocking plugin activation).
export const inject = ['tools', 'connection']

const JSON_OUTPUT = {
  schema: { type: 'object' as const },
  render: (_args: unknown, value: unknown) => [
    { type: 'text' as const, text: JSON.stringify(value, null, 2) },
  ],
}

type AnchorCoordinates = Pick<
  Anchor,
  'summary' | 'characters' | 'location' | 'storyTime' | 'plotFunction' | 'emotion' | 'tags'
>

function emptyCoordinates(): AnchorCoordinates {
  return { summary: '', characters: [], location: '', storyTime: '', plotFunction: '', emotion: '', tags: [] }
}

function asString(value: unknown, max: number): string {
  if (typeof value === 'string') return value.trim().slice(0, max)
  if (typeof value === 'number' || typeof value === 'boolean') return String(value).slice(0, max)
  return ''
}

function asStringArray(value: unknown, maxItems: number, maxLength: number): string[] {
  if (Array.isArray(value)) {
    return value.map(item => asString(item, maxLength)).filter(Boolean).slice(0, maxItems)
  }
  if (typeof value === 'string') {
    return value.split(/[,，、\n]/).map(item => item.trim().slice(0, maxLength)).filter(Boolean).slice(0, maxItems)
  }
  return []
}

/** Extract and parse the first balanced {...} block in a model response. */
function parseCoordinates(text: string): AnchorCoordinates {
  const start = text.indexOf('{')
  if (start === -1) throw new Error('模型未返回 JSON 对象')
  let depth = 0
  let inString = false
  let escaped = false
  for (let index = start; index < text.length; index += 1) {
    const char = text[index]!
    if (inString) {
      if (escaped) escaped = false
      else if (char === '\\') escaped = true
      else if (char === '"') inString = false
      continue
    }
    if (char === '"') inString = true
    else if (char === '{') depth += 1
    else if (char === '}') {
      depth -= 1
      if (depth === 0) {
        const raw = JSON.parse(text.slice(start, index + 1)) as Record<string, unknown>
        return {
          summary: asString(raw.summary, 240),
          characters: asStringArray(raw.characters, 12, 40),
          location: asString(raw.location, 120),
          storyTime: asString(raw.storyTime, 120),
          plotFunction: asString(raw.plotFunction, 120),
          emotion: asString(raw.emotion, 120),
          tags: asStringArray(raw.tags, 12, 40),
        }
      }
    }
  }
  throw new Error('模型返回的 JSON 不完整')
}

/** Read one reported provider usage chunk into the workbench usage shape. */
function tokenUsageFromChunk(chunk: any): TokenUsageTotals | null {
  if (chunk?.type !== 'usage') return null
  const usage = chunk.usage
  if (usage === null || typeof usage !== 'object') return null
  const count = (value: unknown): number => {
    const number = Number(value)
    return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0
  }
  return {
    calls: 1,
    inputTokens: count(usage.inputTokens),
    cacheReadTokens: count(usage.cacheReadTokens),
    cacheWriteTokens: count(usage.cacheWriteTokens),
    outputTokens: count(usage.outputTokens),
  }
}

/** Persist one model call's usage; usage accounting is ancillary and never fails the call. */
async function recordUsage(dir: string, feature: UsageFeature, usage: TokenUsageTotals | null): Promise<void> {
  if (usage === null) return
  try {
    await recordProjectUsage(dir, feature, usage)
  } catch {
    // Usage statistics are best-effort and must never block the AI feature itself.
  }
}

/** One auxiliary completion through the Host's own model route. */
async function parseAnchorCoordinates(ctx: any, dir: string, passage: string): Promise<AnchorCoordinates> {
  const anchor = (await readAiConfig(dir)).anchor
  const llm = ctx.get?.('llm')
  if (!llm) throw new Error('the Host LLM service is unavailable')
  let provider = anchor.provider
  let model = anchor.model
  if (!provider || !model) {
    const selection = ctx.get?.('agentDefaultModel')?.currentSelection?.() ?? {}
    if (!provider) provider = selection.provider
    if (!model) model = selection.model
  }
  if (!provider || !model) throw new Error('no model route is configured for this Host')

  const config = await llm.resolveCallConfig({ provider, model, maxTokens: anchor.maxTokens })
  const limitedPassage = String(passage).slice(0, anchor.passageLimit)
  const messages = [{
    role: 'user' as const,
    content: [{ type: 'text' as const, text: renderAnchorUserPrompt(anchor.userPromptTemplate, limitedPassage) }],
    source: { kind: 'dsh-novel-panel' },
  }]
  let text = ''
  let usage: TokenUsageTotals | null = null
  try {
    for await (const chunk of llm.stream({
      ...config,
      messages,
      system: anchor.systemPrompt,
      purpose: 'novel-anchor',
    })) {
      if (chunk?.type === 'usage') usage = tokenUsageFromChunk(chunk)
      if (chunk?.type === 'text-delta') text += chunk.text
      if (chunk?.type === 'finish' && (chunk.reason as { kind?: string })?.kind === 'error') {
        const failure = (chunk.reason as { failure?: { message?: string; code?: string } }).failure
        throw new Error(`模型路由失败：${failure?.message ?? failure?.code ?? 'unknown model error'}`)
      }
    }
  } finally {
    await recordUsage(dir, 'anchor', usage)
  }
  if (!text.trim()) throw new Error('模型路由返回了空内容')
  return parseCoordinates(text)
}

const AI_COMPLETE_FIELDS = ['chat.systemPrompt', 'chat.extraInstructions', 'anchor.systemPrompt', 'anchor.userPromptTemplate', 'selectionAction.prompt', 'companionAction.prompt'] as const
type AiCompleteField = typeof AI_COMPLETE_FIELDS[number]

function isAiCompleteField(value: unknown): value is AiCompleteField {
  return typeof value === 'string' && (AI_COMPLETE_FIELDS as readonly string[]).includes(value)
}

/** Strip one outer Markdown code fence if the model wrapped its answer. */
function stripCodeFence(text: string): string {
  const trimmed = text.trim()
  if (!trimmed.startsWith('```')) return trimmed
  const lines = trimmed.split('\n')
  if (lines.length >= 2 && lines[lines.length - 1]!.trim() === '```') {
    return lines.slice(1, -1).join('\n').trim()
  }
  return trimmed
}

function completionSystemPrompt(field: AiCompleteField): string {
  const common = [
    'You are a prompt engineer helping an author configure the AI features of Novel Studio, a long-form novel writing workbench.',
    'Turn the author\'s rough, vague instruction into a complete, well-structured prompt.',
    'Output ONLY the completed prompt text. No markdown fences, no explanations, no surrounding quotes.',
    'Use the same language as the author\'s instruction.',
  ]
  if (field === 'chat.systemPrompt') {
    return [
      ...common,
      'Target: the system prompt (persona) of the Novel Studio writing assistant.',
      'The assistant can only use novel_read and novel_update tools to inspect and change the novel project; keep that tool usage clear when relevant.',
      'Describe the role, expertise, working process, and what the assistant should focus on.',
    ].join(' ')
  }
  if (field === 'chat.extraInstructions') {
    return [
      ...common,
      'Target: additional instructions appended after the writing assistant persona.',
      'Focus on writing style, tone, rules, taboos, output preferences and collaboration habits. Keep it actionable and concise.',
    ].join(' ')
  }
  if (field === 'anchor.systemPrompt') {
    return [
      ...common,
      'Target: the system prompt for extracting story coordinates from a passage of a novel.',
      'It MUST keep the strict output contract: respond with ONLY a strict JSON object and no markdown, prose or explanation, with keys summary (string, one sentence), characters (array of names), location (string), storyTime (string), plotFunction (string), emotion (string), tags (array of short tags).',
      'Keep the requirement to use the same language as the passage.',
    ].join(' ')
  }
  if (field === 'anchor.userPromptTemplate') {
    return [
      ...common,
      'Target: the user prompt template for extracting story coordinates.',
      'It MUST contain the literal placeholder {{passage}} where the selected passage is inserted.',
      'Tell the model to extract the story coordinates as JSON.',
    ].join(' ')
  }
  if (field === 'selectionAction.prompt') {
    return [
      ...common,
      'Target: the instruction prompt for an AI action applied to selected text in the Novel Studio writing panel.',
      'Describe how the model should transform the selected passage (for example continue, polish, or rewrite in a style).',
      'It should tell the model to output only the transformed text with no explanations or markdown fences, so the result can be applied to the manuscript.',
    ].join(' ')
  }
  return [
    ...common,
    'Target: the instruction prompt for live commentary shown in the Novel Studio sidebar after a completed paragraph.',
    'Describe what kind of feedback or summary the model should give about the paragraph (for example critique, organize key points, or suggest follow-up ideas).',
    'It should tell the model NOT to rewrite the manuscript, to keep the response concise and concrete, and to answer in the same language as the paragraph.',
  ].join(' ')
}

/** Expand a rough author instruction into a complete prompt for one config field. */
async function completeAiPrompt(ctx: any, dir: string, field: AiCompleteField, instruction: string): Promise<string> {
  const llm = ctx.get?.('llm')
  if (!llm) throw new Error('the Host LLM service is unavailable')
  const selection = ctx.get?.('agentDefaultModel')?.currentSelection?.() ?? {}
  const provider = selection.provider
  const model = selection.model
  if (!provider || !model) throw new Error('no model route is configured for this Host')
  const config = await llm.resolveCallConfig({ provider, model, maxTokens: 1500 })
  const messages = [{
    role: 'user' as const,
    content: [{ type: 'text' as const, text: `Author's rough instruction:\n\n${instruction.slice(0, 4000)}` }],
    source: { kind: 'dsh-novel-panel' },
  }]
  let text = ''
  let usage: TokenUsageTotals | null = null
  try {
    for await (const chunk of llm.stream({
      ...config,
      messages,
      system: completionSystemPrompt(field),
      purpose: 'novel-ai-config',
    })) {
      if (chunk?.type === 'usage') usage = tokenUsageFromChunk(chunk)
      if (chunk?.type === 'text-delta') text += chunk.text
      if (chunk?.type === 'finish' && (chunk.reason as { kind?: string })?.kind === 'error') {
        const failure = (chunk.reason as { failure?: { message?: string; code?: string } }).failure
        throw new Error(`模型路由失败：${failure?.message ?? failure?.code ?? 'unknown model error'}`)
      }
    }
  } finally {
    await recordUsage(dir, 'completion', usage)
  }
  let cleaned = stripCodeFence(text)
  if (!cleaned) throw new Error('模型路由返回了空内容')
  if (field === 'anchor.userPromptTemplate' && !cleaned.includes('{{passage}}')) {
    cleaned = `${cleaned.trimEnd()}\n\n{{passage}}`
  }
  if (field === 'anchor.systemPrompt' && !/\bJSON\b/i.test(cleaned)) {
    cleaned = `${cleaned.trimEnd()}\n\nRespond with ONLY a strict JSON object with keys summary, characters, location, storyTime, plotFunction, emotion, tags.`
  }
  return cleaned.slice(0, 12000)
}

/** Run a configured selection action against a passage through the Host model route. */
async function runSelectionAction(
  ctx: any,
  dir: string,
  action: SelectionAction,
  input: { text: string; before: string; after: string },
): Promise<string> {
  const llm = ctx.get?.('llm')
  if (!llm) throw new Error('the Host LLM service is unavailable')
  const selection = ctx.get?.('agentDefaultModel')?.currentSelection?.() ?? {}
  const provider = selection.provider
  const model = selection.model
  if (!provider || !model) throw new Error('no model route is configured for this Host')
  const config = await llm.resolveCallConfig({ provider, model, maxTokens: 2000 })
  const parts: string[] = []
  if (input.before.trim() !== '') parts.push(`Context before the selection:\n${input.before.slice(-1500)}`)
  parts.push(`Selected passage (apply the instruction to this text):\n${input.text.slice(0, 8000)}`)
  if (input.after.trim() !== '') parts.push(`Context after the selection:\n${input.after.slice(0, 1500)}`)
  const messages = [{
    role: 'user' as const,
    content: [{ type: 'text' as const, text: parts.join('\n\n') }],
    source: { kind: 'dsh-novel-panel' },
  }]
  let text = ''
  let usage: TokenUsageTotals | null = null
  try {
    for await (const chunk of llm.stream({
      ...config,
      messages,
      system: action.prompt,
      purpose: 'novel-selection-action',
    })) {
      if (chunk?.type === 'usage') usage = tokenUsageFromChunk(chunk)
      if (chunk?.type === 'text-delta') text += chunk.text
      if (chunk?.type === 'finish' && (chunk.reason as { kind?: string })?.kind === 'error') {
        const failure = (chunk.reason as { failure?: { message?: string; code?: string } }).failure
        throw new Error(`模型路由失败：${failure?.message ?? failure?.code ?? 'unknown model error'}`)
      }
    }
  } finally {
    await recordUsage(dir, 'selection', usage)
  }
  const cleaned = stripCodeFence(text)
  if (!cleaned) throw new Error('模型路由返回了空内容')
  return cleaned.slice(0, 20000)
}

const COMPANION_MODE_INSTRUCTIONS: Record<CompanionMode, string> = {
  brief: 'Keep your response brief and light: focus on this paragraph only and give a quick reaction or simple evaluation in a few sentences; do not over-analyze.',
  deep: 'Go deeper: use the provided work context (outline, scene summaries, story anchors and surrounding text) to think about connections, character arcs, foreshadowing, continuity, themes and the bigger picture, and give a thoughtful review or reflection rather than a quick reaction.',
}

/** Build a compact whole-work context (meta, outline summaries, anchors) for deep companion mode. */
async function buildCompanionWorkContext(dir: string, sceneId: string): Promise<string> {
  try {
    const [meta, outline, anchors] = await Promise.all([
      readMeta(dir),
      readOutline(dir),
      listAnchors(dir).catch(() => []),
    ])
    const lines: string[] = []
    lines.push(`Work: ${meta.title}${meta.author ? ` by ${meta.author}` : ''}`)
    if (meta.description) lines.push(`Description: ${meta.description}`)
    let currentSceneLine = ''
    let sceneCount = 0
    for (const volume of outline.volumes) {
      lines.push(`Volume: ${volume.title}${volume.summary ? ` — ${volume.summary}` : ''}`)
      for (const chapter of volume.chapters) {
        lines.push(`  Chapter: ${chapter.title}${chapter.summary ? ` — ${chapter.summary}` : ''}`)
        for (const scene of chapter.scenes) {
          sceneCount += 1
          const details = [
            scene.status,
            scene.pov ? `POV ${scene.pov}` : '',
            scene.summary ?? '',
            scene.conflict ? `conflict: ${scene.conflict}` : '',
            scene.hook ? `hook: ${scene.hook}` : '',
            scene.foreshadowing ? `foreshadowing: ${scene.foreshadowing}` : '',
            scene.notes ? `notes: ${scene.notes}` : '',
          ].filter(Boolean)
          lines.push(`    Scene: ${scene.title}${details.length > 0 ? ` (${details.join('; ')})` : ''}`)
          if (scene.id === sceneId) {
            currentSceneLine = `Current scene: ${scene.title}${details.length > 0 ? ` (${details.join('; ')})` : ''}`
          }
        }
      }
    }
    lines.push(`Total scenes: ${sceneCount}`)
    if (currentSceneLine !== '') lines.push(currentSceneLine)
    if (anchors.length > 0) {
      lines.push('Story anchors:')
      for (const anchor of anchors.slice(-20)) {
        const parts = [
          anchor.summary,
          anchor.characters.length > 0 ? `characters: ${anchor.characters.join(', ')}` : '',
          anchor.location ? `location: ${anchor.location}` : '',
          anchor.storyTime ? `time: ${anchor.storyTime}` : '',
          anchor.tags.length > 0 ? `tags: ${anchor.tags.join(', ')}` : '',
        ].filter(Boolean)
        if (parts.length > 0) lines.push(`  - ${parts.join(' | ')}`)
      }
    }
    return lines.join('\n').slice(0, 7000)
  } catch {
    return ''
  }
}

/** Run a configured live-companion action against a completed paragraph. */
async function runCompanionAction(
  ctx: any,
  dir: string,
  action: CompanionAction,
  input: { paragraph: string; before: string; after: string },
  mode: CompanionMode,
  workContext: string,
): Promise<string> {
  const llm = ctx.get?.('llm')
  if (!llm) throw new Error('the Host LLM service is unavailable')
  const selection = ctx.get?.('agentDefaultModel')?.currentSelection?.() ?? {}
  const provider = selection.provider
  const model = selection.model
  if (!provider || !model) throw new Error('no model route is configured for this Host')
  const config = await llm.resolveCallConfig({ provider, model, maxTokens: mode === 'deep' ? 1600 : 600 })
  const parts: string[] = []
  if (mode === 'deep' && workContext.trim() !== '') {
    parts.push(`Work context (for deeper reflection):\n${workContext}`)
  }
  const contextLimit = mode === 'deep' ? 2000 : 300
  if (input.before.trim() !== '') parts.push(`Context before the paragraph:\n${input.before.slice(-contextLimit)}`)
  parts.push(`Paragraph to review:\n${input.paragraph.slice(0, mode === 'deep' ? 4000 : 2000)}`)
  if (input.after.trim() !== '') parts.push(`Context after the paragraph:\n${input.after.slice(0, contextLimit)}`)
  const messages = [{
    role: 'user' as const,
    content: [{ type: 'text' as const, text: parts.join('\n\n') }],
    source: { kind: 'dsh-novel-panel' },
  }]
  let text = ''
  let usage: TokenUsageTotals | null = null
  try {
    for await (const chunk of llm.stream({
      ...config,
      messages,
      system: `${action.prompt}\n\n${COMPANION_MODE_INSTRUCTIONS[mode]}`,
      purpose: 'novel-companion',
    })) {
      if (chunk?.type === 'usage') usage = tokenUsageFromChunk(chunk)
      if (chunk?.type === 'text-delta') text += chunk.text
      if (chunk?.type === 'finish' && (chunk.reason as { kind?: string })?.kind === 'error') {
        const failure = (chunk.reason as { failure?: { message?: string; code?: string } }).failure
        throw new Error(`模型路由失败：${failure?.message ?? failure?.code ?? 'unknown model error'}`)
      }
    }
  } finally {
    await recordUsage(dir, 'companion', usage)
  }
  const cleaned = stripCodeFence(text)
  if (!cleaned) throw new Error('模型路由返回了空内容')
  return cleaned.slice(0, 8000)
}

function expandHome(input: string): string {
  if (input === '~') return os.homedir()
  if (input.startsWith('~/')) return path.join(os.homedir(), input.slice(2))
  return input
}

function errorResult(error: unknown): { ok: false; error: { code: string; message: string; details: unknown } } {
  if (error instanceof NovelError) {
    return { ok: false, error: { code: error.code, message: error.message, details: error.details ?? {} } }
  }
  return {
    ok: false,
    error: { code: 'novel/failed', message: error instanceof Error ? error.message : String(error), details: {} },
  }
}

function projectDir(payload: unknown): string {
  const raw = (payload ?? {}) as Record<string, unknown>
  if (typeof raw.path !== 'string' || raw.path.trim() === '') {
    throw new NovelError('novel/invalid-input', 'path is required')
  }
  return path.resolve(expandHome(raw.path.trim()))
}

/** Resolve the project directory for a tool call: explicit path, else the session cwd. */
async function resolveToolDir(ctx: any, exec: any, explicit: unknown): Promise<string> {
  if (typeof explicit === 'string' && explicit.trim() !== '') return path.resolve(expandHome(explicit.trim()))
  const workingDirectory = ctx.get?.('workingDirectory')
  if (exec?.agent !== undefined && workingDirectory !== undefined) {
    const cwd = await workingDirectory.ensure(exec.agent, exec.signal)
    if (typeof cwd === 'string' && cwd.length > 0) return path.resolve(cwd)
  }
  throw new NovelError(
    'novel/invalid-input',
    'Provide `path` (the novel project directory), or call from a session whose working directory is a novel project.',
  )
}

function summarizeProject(project: ProjectView): Record<string, unknown> {
  return {
    path: project.path,
    title: project.title,
    meta: project.meta,
    revision: project.revision,
    totalWords: project.totalWords,
    sceneCount: project.sceneCount,
    outline: project.outline,
  }
}

export function apply(ctx: any): void {
  // RPC channels are served by the WebServer; wait for it instead of failing
  // activation when this bundle boots before the server is mounted.
  ctx.inject(['connection', 'webServer'], (scope: any) => {
    scope.connection.rpc.handle(CHANNEL, async (endpoint: string, payload: any) => {
    try {
      switch (endpoint) {
        case 'project/open':
          return { ok: true, value: await projectView(projectDir(payload)) }
        case 'project/create': {
          const dir = projectDir(payload)
          const title = typeof payload?.title === 'string' ? payload.title : undefined
          return { ok: true, value: await createProject(dir, title) }
        }
        case 'project/probe': {
          const dir = projectDir(payload)
          const novel = await isNovelProject(dir)
          if (!novel) return { ok: true, value: { path: dir, novel: false } }
          const meta = await readMeta(dir)
          return { ok: true, value: { path: dir, novel: true, title: meta.title } }
        }
        case 'project/revision':
          return { ok: true, value: { revision: await projectRevision(projectDir(payload)) } }
        case 'scene/read':
          return { ok: true, value: await readScene(projectDir(payload), String(payload?.sceneId ?? '')) }
        case 'scene/write': {
          const result = await writeScene(
            projectDir(payload),
            String(payload?.sceneId ?? ''),
            typeof payload?.text === 'string' ? payload.text : '',
            typeof payload?.baseRevision === 'string' ? payload.baseRevision : undefined,
          )
          return { ok: true, value: result }
        }
        case 'outline/updateScene': {
          const patch = (payload?.patch ?? {}) as ScenePatch
          return {
            ok: true,
            value: await updateScene(projectDir(payload), String(payload?.sceneId ?? ''), patch),
          }
        }
        case 'outline/addScene': {
          const result = await addScene(
            projectDir(payload),
            String(payload?.chapterId ?? ''),
            typeof payload?.title === 'string' ? payload.title : undefined,
          )
          return { ok: true, value: result }
        }
        case 'outline/addChapter': {
          const result = await addChapter(
            projectDir(payload),
            String(payload?.volumeId ?? ''),
            typeof payload?.title === 'string' ? payload.title : undefined,
          )
          return { ok: true, value: result }
        }
        case 'outline/updateChapter': {
          const patch = (payload?.patch ?? {}) as ChapterPatch
          if (typeof payload?.title === 'string') patch.title = payload.title
          return {
            ok: true,
            value: await updateChapter(projectDir(payload), String(payload?.chapterId ?? ''), patch),
          }
        }
        case 'outline/moveChapter':
          return {
            ok: true,
            value: await moveChapter(
              projectDir(payload),
              String(payload?.chapterId ?? ''),
              payload?.direction === 'up' ? 'up' : 'down',
            ),
          }
        case 'outline/deleteChapter':
          return { ok: true, value: await deleteChapter(projectDir(payload), String(payload?.chapterId ?? '')) }
        case 'outline/addVolume': {
          const result = await addVolume(
            projectDir(payload),
            typeof payload?.title === 'string' ? payload.title : undefined,
          )
          return { ok: true, value: result }
        }
        case 'outline/updateVolume': {
          const patch = (payload?.patch ?? {}) as VolumePatch
          if (typeof payload?.title === 'string') patch.title = payload.title
          return {
            ok: true,
            value: await updateVolume(projectDir(payload), String(payload?.volumeId ?? ''), patch),
          }
        }
        case 'outline/moveVolume':
          return {
            ok: true,
            value: await moveVolume(
              projectDir(payload),
              String(payload?.volumeId ?? ''),
              payload?.direction === 'up' ? 'up' : 'down',
            ),
          }
        case 'outline/deleteVolume':
          return { ok: true, value: await deleteVolume(projectDir(payload), String(payload?.volumeId ?? '')) }
        case 'chat/list':
          return { ok: true, value: { sessions: await listChatSessions(projectDir(payload)) } }
        case 'chat/add':
          return {
            ok: true,
            value: { sessions: await addChatSession(projectDir(payload), String(payload?.sessionId ?? '')) },
          }
        case 'outline/moveScene':
          return {
            ok: true,
            value: await moveScene(
              projectDir(payload),
              String(payload?.sceneId ?? ''),
              payload?.direction === 'up' ? 'up' : 'down',
            ),
          }
        case 'outline/deleteScene':
          return { ok: true, value: await deleteScene(projectDir(payload), String(payload?.sceneId ?? '')) }
        case 'anchor/list':
          return { ok: true, value: { anchors: await listAnchors(projectDir(payload)) } }
        case 'aiConfig/read': {
          const dir = projectDir(payload)
          return { ok: true, value: { config: await readAiConfig(dir), defaults: DEFAULT_AI_CONFIG } }
        }
        case 'aiConfig/update': {
          const dir = projectDir(payload)
          const config = await writeAiConfig(dir, payload?.config)
          return { ok: true, value: { config, defaults: DEFAULT_AI_CONFIG } }
        }
        case 'aiConfig/complete': {
          const dir = projectDir(payload)
          const field = payload?.field
          if (!isAiCompleteField(field)) {
            throw new NovelError('novel/invalid-input', `field must be one of: ${AI_COMPLETE_FIELDS.join(', ')}`)
          }
          const instruction = typeof payload?.instruction === 'string' ? payload.instruction.trim() : ''
          if (instruction === '') {
            throw new NovelError('novel/invalid-input', 'instruction is required')
          }
          const text = await completeAiPrompt(ctx, dir, field, instruction)
          return { ok: true, value: { field, text } }
        }
        case 'selection/run': {
          const dir = projectDir(payload)
          const actionId = typeof payload?.actionId === 'string' ? payload.actionId : ''
          const config = await readAiConfig(dir)
          const action = config.selection.actions.find(candidate => candidate.id === actionId)
          if (!action) throw new NovelError('novel/invalid-input', 'unknown selection action')
          if (!action.enabled) throw new NovelError('novel/invalid-input', 'selection action is disabled')
          const text = typeof payload?.text === 'string' ? payload.text : ''
          if (text.trim() === '') throw new NovelError('novel/invalid-input', 'text is required')
          const before = typeof payload?.before === 'string' ? payload.before : ''
          const after = typeof payload?.after === 'string' ? payload.after : ''
          const result = await runSelectionAction(ctx, dir, action, { text, before, after })
          return { ok: true, value: { actionId, text: result } }
        }
        case 'companion/list':
          return { ok: true, value: { comments: await listCompanionComments(projectDir(payload)) } }
        case 'companion/run': {
          const dir = projectDir(payload)
          const sceneId = typeof payload?.sceneId === 'string' ? payload.sceneId : ''
          const actionId = typeof payload?.actionId === 'string' ? payload.actionId : ''
          const paragraph = typeof payload?.paragraph === 'string' ? payload.paragraph.trim() : ''
          if (sceneId === '') throw new NovelError('novel/invalid-input', 'sceneId is required')
          if (paragraph === '') throw new NovelError('novel/invalid-input', 'paragraph is required')
          const config = await readAiConfig(dir)
          if (!config.companion.enabled) throw new NovelError('novel/invalid-input', 'companion mode is disabled')
          const action = config.companion.actions.find(candidate => candidate.id === actionId)
          if (!action) throw new NovelError('novel/invalid-input', 'unknown companion action')
          if (!action.enabled) throw new NovelError('novel/invalid-input', 'companion action is disabled')
          const before = typeof payload?.before === 'string' ? payload.before : ''
          const after = typeof payload?.after === 'string' ? payload.after : ''
          const mode = config.companion.mode
          const workContext = mode === 'deep' ? await buildCompanionWorkContext(dir, sceneId) : ''
          const text = await runCompanionAction(ctx, dir, action, { paragraph, before, after }, mode, workContext)
          const result = await addCompanionComment(dir, {
            sceneId,
            actionId: action.id,
            actionLabel: action.label,
            paragraph,
            text,
          })
          return { ok: true, value: { comment: result.comment } }
        }
        case 'companion/delete': {
          const id = typeof payload?.id === 'string' ? payload.id : ''
          if (id === '') throw new NovelError('novel/invalid-input', 'id is required')
          const result = await deleteCompanionComment(projectDir(payload), id)
          return { ok: true, value: result }
        }
        case 'anchor/add': {
          const dir = projectDir(payload)
          const sceneId = typeof payload?.sceneId === 'string' ? payload.sceneId : ''
          const text = typeof payload?.text === 'string' ? payload.text : ''
          let coordinates = emptyCoordinates()
          let status: Anchor['status'] = 'ready'
          let error: string | undefined
          try {
            coordinates = await parseAnchorCoordinates(ctx, dir, text)
          } catch (cause) {
            // Never block the author: a failed route still records the passage.
            status = 'failed'
            error = cause instanceof Error ? cause.message : String(cause)
          }
          const result = await addAnchor(dir, {
            sceneId,
            text,
            ...coordinates,
            status,
            ...(error ? { error } : {}),
          })
          return { ok: true, value: result }
        }
        case 'anchor/update': {
          const patch = (payload?.patch ?? {}) as AnchorPatch
          return {
            ok: true,
            value: await updateAnchor(projectDir(payload), String(payload?.id ?? ''), patch),
          }
        }
        case 'anchor/delete':
          return { ok: true, value: await deleteAnchor(projectDir(payload), String(payload?.id ?? '')) }
        case 'usage/read':
          return { ok: true, value: { usage: await readProjectUsage(projectDir(payload)) } }
        default:
          return {
            ok: false,
            error: { code: 'novel/unknown-endpoint', message: `Unknown endpoint "${endpoint}"`, details: {} },
          }
      }
    } catch (error) {
      return errorResult(error)
    }
    })
  })

  ctx.tools.register({
    name: 'novel_read',
    description: 'Read a novel project managed by the Novel Panel: project overview, outline (volumes/chapters/scenes with word counts and status), stats, the story anchor list, or one scene\'s text with its revision. The project is the session working directory when it contains novel.yml, or pass `path`.',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Novel project directory. Defaults to the session working directory.' },
        what: {
          type: 'string',
          enum: ['project', 'outline', 'stats', 'scene', 'anchors'],
          description: 'What to read. `scene` requires sceneId; `anchors` returns the story anchor list.',
        },
        sceneId: { type: 'string', description: 'Scene id from the outline; required when what is scene.' },
      },
      required: ['what'],
      additionalProperties: false,
    },
    output: JSON_OUTPUT,
    execute: async (args: any, exec: any) => {
      const dir = await resolveToolDir(ctx, exec, args?.path)
      const what = args?.what
      if (what === 'anchors') {
        return await listAnchors(dir)
      }
      if (what === 'stats') {
        const project = await projectView(dir)
        return {
          path: project.path,
          title: project.title,
          revision: project.revision,
          totalWords: project.totalWords,
          sceneCount: project.sceneCount,
        }
      }
      if (what === 'scene') {
        if (typeof args?.sceneId !== 'string' || args.sceneId === '') {
          throw new NovelError('novel/invalid-input', 'sceneId is required when what is scene')
        }
        return await readScene(dir, args.sceneId)
      }
      if (what === 'project' || what === 'outline') {
        return summarizeProject(await projectView(dir))
      }
      throw new NovelError('novel/invalid-input', 'what must be one of: project, outline, stats, scene, anchors')
    },
  })

  ctx.tools.register({
    name: 'novel_update',
    description: 'Change a novel project managed by the Novel Panel. Actions: `scene.write` replaces a scene\'s text (pass baseRevision from a prior read to detect concurrent edits), `scene.add` creates a new scene in a chapter, `scene.update` changes a scene\'s title, summary, status, POV, characters, targetWords, conflict, hook, foreshadowing, or notes, `scene.move` reorders a scene within its chapter, `scene.delete` removes a scene and its file, `chapter.add` creates a chapter in a volume, `chapter.update` changes a chapter\'s title, summary, status, or targetWords, `chapter.move` reorders a chapter within its volume, `chapter.delete` removes a chapter and all its scene files, `volume.add` creates a new volume, `volume.update` changes a volume\'s title, summary, or status, `volume.move` reorders a volume, `volume.delete` removes a volume and all its chapters, scenes and prose files, `anchor.delete` removes a story anchor by anchorId. The open workbench refreshes from the files.',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Novel project directory. Defaults to the session working directory.' },
        action: {
          type: 'string',
          enum: ['scene.write', 'scene.add', 'scene.update', 'scene.move', 'scene.delete', 'chapter.add', 'chapter.update', 'chapter.move', 'chapter.delete', 'volume.add', 'volume.update', 'volume.move', 'volume.delete', 'anchor.delete'],
          description: 'The change to apply.',
        },
        sceneId: { type: 'string', description: 'Target scene id for scene.write and scene.update.' },
        anchorId: { type: 'string', description: 'Target anchor id for anchor.delete.' },
        text: { type: 'string', description: 'Full new scene text for scene.write.' },
        baseRevision: { type: 'string', description: 'Revision from a prior scene read; when given, a stale value fails instead of overwriting.' },
        chapterId: { type: 'string', description: 'Target chapter id for scene.add.' },
        volumeId: { type: 'string', description: 'Target volume id for chapter.add and all volume.* actions.' },
        chapterTitle: { type: 'string', description: 'Chapter title for chapter.add, or a convenience title for chapter.update.' },
        volumeTitle: { type: 'string', description: 'Volume title for volume.add, or a convenience title for volume.update.' },
        direction: { type: 'string', enum: ['up', 'down'], description: 'Move direction for scene.move, chapter.move and volume.move.' },
        title: { type: 'string', description: 'Scene title for scene.add, or a convenience title for scene.update.' },
        patch: {
          type: 'object',
          description: 'Scene fields for scene.update, chapter fields (title, summary, status, targetWords) for chapter.update, or volume fields (title, summary, status) for volume.update.',
          properties: {
            title: { type: 'string' },
            summary: { type: 'string' },
            status: { type: 'string' },
            pov: { type: 'string' },
            characters: { type: 'array', items: { type: 'string' } },
            targetWords: { type: 'number' },
            conflict: { type: 'string' },
            hook: { type: 'string' },
            foreshadowing: { type: 'string' },
            notes: { type: 'string' },
          },
          additionalProperties: false,
        },
      },
      required: ['action'],
      additionalProperties: false,
    },
    output: JSON_OUTPUT,
    execute: async (args: any, exec: any) => {
      const dir = await resolveToolDir(ctx, exec, args?.path)
      const action = args?.action
      if (action === 'scene.write') {
        if (typeof args?.sceneId !== 'string' || args.sceneId === '') {
          throw new NovelError('novel/invalid-input', 'sceneId is required for scene.write')
        }
        if (typeof args?.text !== 'string') throw new NovelError('novel/invalid-input', 'text is required for scene.write')
        const result = await writeScene(dir, args.sceneId, args.text, typeof args?.baseRevision === 'string' ? args.baseRevision : undefined)
        const project = await projectView(dir)
        return { ...result, projectRevision: project.revision, totalWords: project.totalWords }
      }
      if (action === 'scene.add') {
        if (typeof args?.chapterId !== 'string' || args.chapterId === '') {
          throw new NovelError('novel/invalid-input', 'chapterId is required for scene.add')
        }
        const result = await addScene(dir, args.chapterId, typeof args?.title === 'string' ? args.title : undefined)
        return {
          sceneId: result.sceneId,
          projectRevision: result.project.revision,
          sceneCount: result.project.sceneCount,
          outline: result.project.outline,
        }
      }
      if (action === 'scene.update') {
        if (typeof args?.sceneId !== 'string' || args.sceneId === '') {
          throw new NovelError('novel/invalid-input', 'sceneId is required for scene.update')
        }
        const patch: ScenePatch = { ...(args?.patch && typeof args.patch === 'object' ? args.patch : {}) }
        if (typeof args?.title === 'string') patch.title = args.title
        const project = await updateScene(dir, args.sceneId, patch)
        return { projectRevision: project.revision, outline: project.outline }
      }
      if (action === 'scene.move') {
        if (typeof args?.sceneId !== 'string' || args.sceneId === '') {
          throw new NovelError('novel/invalid-input', 'sceneId is required for scene.move')
        }
        const project = await moveScene(dir, args.sceneId, args?.direction === 'up' ? 'up' : 'down')
        return { projectRevision: project.revision, outline: project.outline }
      }
      if (action === 'scene.delete') {
        if (typeof args?.sceneId !== 'string' || args.sceneId === '') {
          throw new NovelError('novel/invalid-input', 'sceneId is required for scene.delete')
        }
        const project = await deleteScene(dir, args.sceneId)
        return { projectRevision: project.revision, sceneCount: project.sceneCount, outline: project.outline }
      }
      if (action === 'chapter.add') {
        if (typeof args?.volumeId !== 'string' || args.volumeId === '') {
          throw new NovelError('novel/invalid-input', 'volumeId is required for chapter.add')
        }
        const result = await addChapter(dir, args.volumeId, typeof args?.chapterTitle === 'string' ? args.chapterTitle : undefined)
        return { chapterId: result.chapterId, projectRevision: result.project.revision, outline: result.project.outline }
      }
      if (action === 'chapter.update') {
        if (typeof args?.chapterId !== 'string' || args.chapterId === '') {
          throw new NovelError('novel/invalid-input', 'chapterId is required for chapter.update')
        }
        const patch: ChapterPatch = { ...(args?.patch && typeof args.patch === 'object' ? args.patch : {}) }
        if (typeof args?.chapterTitle === 'string') patch.title = args.chapterTitle
        const project = await updateChapter(dir, args.chapterId, patch)
        return { projectRevision: project.revision, outline: project.outline }
      }
      if (action === 'chapter.move') {
        if (typeof args?.chapterId !== 'string' || args.chapterId === '') {
          throw new NovelError('novel/invalid-input', 'chapterId is required for chapter.move')
        }
        const project = await moveChapter(dir, args.chapterId, args?.direction === 'up' ? 'up' : 'down')
        return { projectRevision: project.revision, outline: project.outline }
      }
      if (action === 'chapter.delete') {
        if (typeof args?.chapterId !== 'string' || args.chapterId === '') {
          throw new NovelError('novel/invalid-input', 'chapterId is required for chapter.delete')
        }
        const project = await deleteChapter(dir, args.chapterId)
        return { projectRevision: project.revision, sceneCount: project.sceneCount, outline: project.outline }
      }
      if (action === 'volume.add') {
        const result = await addVolume(dir, typeof args?.volumeTitle === 'string' ? args.volumeTitle : undefined)
        return { volumeId: result.volumeId, projectRevision: result.project.revision, outline: result.project.outline }
      }
      if (action === 'volume.update') {
        if (typeof args?.volumeId !== 'string' || args.volumeId === '') {
          throw new NovelError('novel/invalid-input', 'volumeId is required for volume.update')
        }
        const patch: VolumePatch = { ...(args?.patch && typeof args.patch === 'object' ? args.patch : {}) }
        if (typeof args?.volumeTitle === 'string') patch.title = args.volumeTitle
        const project = await updateVolume(dir, args.volumeId, patch)
        return { projectRevision: project.revision, outline: project.outline }
      }
      if (action === 'volume.move') {
        if (typeof args?.volumeId !== 'string' || args.volumeId === '') {
          throw new NovelError('novel/invalid-input', 'volumeId is required for volume.move')
        }
        const project = await moveVolume(dir, args.volumeId, args?.direction === 'up' ? 'up' : 'down')
        return { projectRevision: project.revision, outline: project.outline }
      }
      if (action === 'volume.delete') {
        if (typeof args?.volumeId !== 'string' || args.volumeId === '') {
          throw new NovelError('novel/invalid-input', 'volumeId is required for volume.delete')
        }
        const project = await deleteVolume(dir, args.volumeId)
        return { projectRevision: project.revision, sceneCount: project.sceneCount, outline: project.outline }
      }
      if (action === 'anchor.delete') {
        if (typeof args?.anchorId !== 'string' || args.anchorId === '') {
          throw new NovelError('novel/invalid-input', 'anchorId is required for anchor.delete')
        }
        const result = await deleteAnchor(dir, args.anchorId)
        return { anchorId: args.anchorId, projectRevision: result.project.revision }
      }
      throw new NovelError('novel/invalid-input', 'action must be one of: scene.write, scene.add, scene.update, scene.move, scene.delete, chapter.add, chapter.update, chapter.move, chapter.delete, volume.add, volume.update, volume.move, volume.delete, anchor.delete')
    },
  })
}
