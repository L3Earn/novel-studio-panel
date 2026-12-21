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
  addScene,
  addVolume,
  createProject,
  deleteAnchor,
  deleteChapter,
  deleteScene,
  deleteVolume,
  isNovelProject,
  listAnchors,
  listChatSessions,
  moveChapter,
  moveScene,
  moveVolume,
  projectRevision,
  projectView,
  readMeta,
  readScene,
  updateAnchor,
  updateChapter,
  updateScene,
  updateVolume,
  writeScene,
} from './core.ts'
import type { Anchor, AnchorPatch, ChapterPatch, ProjectView, ScenePatch, VolumePatch } from './core.ts'

const CHANNEL = '/novel'

// llm/agentDefaultModel are optional at runtime (ctx.get), but listing them
// here keeps the plugin activation order correct when the Host provides them.
export const inject = ['tools', 'connection', 'llm', 'agentDefaultModel']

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

const ANCHOR_SYSTEM_PROMPT = [
  'You extract story coordinates from a passage of a novel.',
  'Respond with ONLY a strict JSON object and no markdown, prose or explanation.',
  'Use the same language as the passage.',
  'Keys: summary (one sentence), characters (array of names), location (string),',
  'storyTime (string), plotFunction (string, e.g. setup, turning point, climax, resolution, transition),',
  'emotion (string), tags (array of short tags).',
].join(' ')

const ANCHOR_USER_PREFIX = 'Extract the story coordinates of this passage:\n\n'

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

/** One auxiliary completion through the Host's own model route. */
async function parseAnchorCoordinates(ctx: any, passage: string): Promise<AnchorCoordinates> {
  const llm = ctx.get?.('llm')
  if (!llm) throw new Error('the Host LLM service is unavailable')
  const selection = ctx.get?.('agentDefaultModel')?.currentSelection?.() ?? {}
  const provider = selection.provider
  const model = selection.model
  if (!provider || !model) throw new Error('no model route is configured for this Host')

  const config = await llm.resolveCallConfig({ provider, model, maxTokens: 800 })
  const messages = [{
    role: 'user' as const,
    content: [{ type: 'text' as const, text: `${ANCHOR_USER_PREFIX}${String(passage).slice(0, 6000)}` }],
    source: { kind: 'dsh-novel-panel' },
  }]
  let text = ''
  for await (const chunk of llm.stream({
    ...config,
    messages,
    system: ANCHOR_SYSTEM_PROMPT,
    purpose: 'novel-anchor',
  })) {
    if (chunk?.type === 'text-delta') text += chunk.text
    if (chunk?.type === 'finish' && (chunk.reason as { kind?: string })?.kind === 'error') {
      const failure = (chunk.reason as { failure?: { message?: string; code?: string } }).failure
      throw new Error(`模型路由失败：${failure?.message ?? failure?.code ?? 'unknown model error'}`)
    }
  }
  if (!text.trim()) throw new Error('模型路由返回了空内容')
  return parseCoordinates(text)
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
  ctx.effect(() => ctx.connection.rpc.handle(CHANNEL, async (endpoint: string, payload: any) => {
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
        case 'anchor/add': {
          const dir = projectDir(payload)
          const sceneId = typeof payload?.sceneId === 'string' ? payload.sceneId : ''
          const text = typeof payload?.text === 'string' ? payload.text : ''
          let coordinates = emptyCoordinates()
          let status: Anchor['status'] = 'ready'
          let error: string | undefined
          try {
            coordinates = await parseAnchorCoordinates(ctx, text)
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
        default:
          return {
            ok: false,
            error: { code: 'novel/unknown-endpoint', message: `Unknown endpoint "${endpoint}"`, details: {} },
          }
      }
    } catch (error) {
      return errorResult(error)
    }
  }), 'novel-panel: rpc channel')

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
