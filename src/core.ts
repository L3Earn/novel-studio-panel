/**
 * Novel project domain core: pure file-based project logic, independent of DSH.
 *
 * A project is a directory with `novel.yml` (metadata) and `outline.yml`
 * (volumes -> chapters -> scenes). Scene prose lives in plain Markdown files.
 */
import { promises as fs } from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
import yaml from 'js-yaml'
import { AI_CONFIG_FILE, normalizeAiConfig } from './ai-config.ts'
import type { AiConfig } from './ai-config.ts'
import type { CompanionComment } from './companion.ts'
import {
  USAGE_FILE,
  addTokenUsage,
  emptyProjectUsage,
  emptyTokenUsageTotals,
  normalizeProjectUsage,
} from './usage.ts'
import type { ProjectUsage, TokenUsageTotals, UsageFeature } from './usage.ts'

export const NOVEL_FILE = 'novel.yml'
export const OUTLINE_FILE = 'outline.yml'
export const SCHEMA = 1
export const ANCHORS_FILE = '.novel/anchors.json'
export const MAX_ANCHORS = 500
export const COMPANION_FILE = '.novel/companion.json'
export const MAX_COMPANION_COMMENTS = 300

export class NovelError extends Error {
  readonly code: string
  readonly details?: unknown
  constructor(code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'NovelError'
    this.code = code
    this.details = details
  }
}

export interface NovelMeta {
  title: string
  author?: string
  language?: string
  description?: string
}

export interface OutlineScene {
  id: string
  title: string
  file: string
  summary?: string
  status?: string
  pov?: string
  characters?: string[]
  targetWords?: number
  conflict?: string
  hook?: string
  foreshadowing?: string
  notes?: string
}

export interface OutlineChapter {
  id: string
  title: string
  summary?: string
  status?: string
  targetWords?: number
  scenes: OutlineScene[]
}

export interface OutlineVolume {
  id: string
  title: string
  summary?: string
  status?: string
  chapters: OutlineChapter[]
}

export interface Outline {
  schema: number
  volumes: OutlineVolume[]
}

export interface SceneView extends OutlineScene {
  words: number
  exists: boolean
  revision: string
}

/** A chapter enriched with derived progress (word count, scene count). */
export interface ChapterView extends Omit<OutlineChapter, 'scenes'> {
  words: number
  sceneCount: number
  scenes: SceneView[]
}

export interface OutlineView {
  schema: number
  volumes: Array<Omit<OutlineVolume, 'chapters'> & {
    chapters: ChapterView[]
  }>
}

export interface ProjectView {
  path: string
  title: string
  meta: NovelMeta
  outline: OutlineView
  totalWords: number
  sceneCount: number
  revision: string
}

export interface SceneContent {
  sceneId: string
  title: string
  file: string
  text: string
  revision: string
  words: number
}

export interface ScenePatch {
  title?: string
  summary?: string
  status?: string
  pov?: string
  characters?: string[]
  targetWords?: number
  conflict?: string
  hook?: string
  foreshadowing?: string
  notes?: string
}

/** Editable chapter metadata. */
export interface ChapterPatch {
  title?: string
  summary?: string
  status?: string
  targetWords?: number
}

/** Editable volume metadata. */
export interface VolumePatch {
  title?: string
  summary?: string
  status?: string
}

/** A marked passage with structured story coordinates. */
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

/** Mutable anchor fields; `id` and `createdAt` are preserved by updateAnchor. */
export interface AnchorPatch {
  sceneId?: string
  text?: string
  summary?: string
  characters?: string[]
  location?: string
  storyTime?: string
  plotFunction?: string
  emotion?: string
  tags?: string[]
  status?: Anchor['status']
  error?: string
}

export function sha1(text: string): string {
  return createHash('sha1').update(text, 'utf8').digest('hex')
}

/** Count CJK characters plus Latin-style word tokens. */
export function countWords(text: string): number {
  const cjk = text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu)?.length ?? 0
  const latin = text
    .replace(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu, ' ')
    .match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)?.length ?? 0
  return cjk + latin
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function optionalStr(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined
}

function parseYamlFile(text: string, file: string): unknown {
  try {
    return yaml.load(text)
  } catch (error) {
    throw new NovelError('novel/invalid-yaml', `${file} is not valid YAML: ${error instanceof Error ? error.message : String(error)}`)
  }
}

function normalizeOutline(raw: unknown): Outline {
  const source = (raw ?? {}) as Record<string, unknown>
  const rawVolumes = Array.isArray(source.volumes) ? source.volumes : []
  const seen = new Set<string>()
  const volumes = rawVolumes.map((rawVolume, volumeIndex) => {
    const volume = (rawVolume ?? {}) as Record<string, unknown>
    const volumeId = str(volume.id) || `v-${String(volumeIndex + 1).padStart(3, '0')}`
    const rawChapters = Array.isArray(volume.chapters) ? volume.chapters : []
    const chapters = rawChapters.map((rawChapter, chapterIndex) => {
      const chapter = (rawChapter ?? {}) as Record<string, unknown>
      const chapterId = str(chapter.id) || `${volumeId}-c-${String(chapterIndex + 1).padStart(2, '0')}`
      const rawScenes = Array.isArray(chapter.scenes) ? chapter.scenes : []
      const scenes = rawScenes.map((rawScene, sceneIndex) => {
        const scene = (rawScene ?? {}) as Record<string, unknown>
        const id = str(scene.id) || `${chapterId}-s-${String(sceneIndex + 1).padStart(2, '0')}`
        if (seen.has(id)) throw new NovelError('novel/duplicate-scene', `outline.yml contains duplicate scene id "${id}"`)
        seen.add(id)
        return {
          id,
          title: str(scene.title) || `场景 ${sceneIndex + 1}`,
          file: str(scene.file) || `manuscript/${id}.md`,
          ...(optionalStr(scene.summary) !== undefined ? { summary: optionalStr(scene.summary) } : {}),
          ...(optionalStr(scene.status) !== undefined ? { status: optionalStr(scene.status) } : {}),
          ...(optionalStr(scene.pov) !== undefined ? { pov: optionalStr(scene.pov) } : {}),
          ...(Array.isArray(scene.characters) ? { characters: scene.characters.filter((c): c is string => typeof c === 'string') } : {}),
          ...(typeof scene.targetWords === 'number' ? { targetWords: scene.targetWords } : {}),
          ...(optionalStr(scene.conflict) !== undefined ? { conflict: optionalStr(scene.conflict) } : {}),
          ...(optionalStr(scene.hook) !== undefined ? { hook: optionalStr(scene.hook) } : {}),
          ...(optionalStr(scene.foreshadowing) !== undefined ? { foreshadowing: optionalStr(scene.foreshadowing) } : {}),
          ...(optionalStr(scene.notes) !== undefined ? { notes: optionalStr(scene.notes) } : {}),
        } satisfies OutlineScene
      })
      return {
        id: chapterId,
        title: str(chapter.title) || `第 ${chapterIndex + 1} 章`,
        ...(optionalStr(chapter.summary) !== undefined ? { summary: optionalStr(chapter.summary) } : {}),
        ...(optionalStr(chapter.status) !== undefined ? { status: optionalStr(chapter.status) } : {}),
        ...(typeof chapter.targetWords === 'number' ? { targetWords: chapter.targetWords } : {}),
        scenes,
      } satisfies OutlineChapter
    })
    return {
      id: volumeId,
      title: str(volume.title) || `第 ${volumeIndex + 1} 卷`,
      ...(optionalStr(volume.summary) !== undefined ? { summary: optionalStr(volume.summary) } : {}),
      ...(optionalStr(volume.status) !== undefined ? { status: optionalStr(volume.status) } : {}),
      chapters,
    } satisfies OutlineVolume
  })
  return { schema: typeof source.schema === 'number' ? source.schema : SCHEMA, volumes }
}

export function dumpOutline(outline: Outline): string {
  return yaml.dump(outline, { lineWidth: -1, noRefs: true, schema: yaml.DEFAULT_SCHEMA })
}

export function resolveProject(dir: string): string {
  return path.resolve(dir)
}

export async function isNovelProject(dir: string): Promise<boolean> {
  try {
    const stat = await fs.stat(path.join(resolveProject(dir), NOVEL_FILE))
    return stat.isFile()
  } catch {
    return false
  }
}

export async function readMeta(dir: string): Promise<NovelMeta> {
  const root = resolveProject(dir)
  let text: string
  try {
    text = await fs.readFile(path.join(root, NOVEL_FILE), 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new NovelError('novel/not-a-project', `${root} is not a novel project (missing ${NOVEL_FILE})`)
    }
    throw error
  }
  const raw = (parseYamlFile(text, NOVEL_FILE) ?? {}) as Record<string, unknown>
  return {
    title: str(raw.title) || path.basename(root),
    ...(optionalStr(raw.author) !== undefined ? { author: optionalStr(raw.author) } : {}),
    ...(optionalStr(raw.language) !== undefined ? { language: optionalStr(raw.language) } : {}),
    ...(optionalStr(raw.description) !== undefined ? { description: optionalStr(raw.description) } : {}),
  }
}

export async function readOutline(dir: string): Promise<Outline> {
  const root = resolveProject(dir)
  let text: string
  try {
    text = await fs.readFile(path.join(root, OUTLINE_FILE), 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new NovelError('novel/not-a-project', `${root} is not a novel project (missing ${OUTLINE_FILE})`)
    }
    throw error
  }
  return normalizeOutline(parseYamlFile(text, OUTLINE_FILE))
}

export function findScene(outline: Outline, sceneId: string): {
  volume: OutlineVolume
  chapter: OutlineChapter
  scene: OutlineScene
} {
  for (const volume of outline.volumes) {
    for (const chapter of volume.chapters) {
      for (const scene of chapter.scenes) {
        if (scene.id === sceneId) return { volume, chapter, scene }
      }
    }
  }
  throw new NovelError('novel/scene-not-found', `No scene with id "${sceneId}"`)
}

export function sceneFiles(outline: Outline): string[] {
  return outline.volumes.flatMap(volume => volume.chapters.flatMap(chapter => chapter.scenes.map(scene => scene.file)))
}

export function resolveSceneFile(dir: string, file: string): string {
  const root = resolveProject(dir)
  const target = path.resolve(root, file)
  const relative = path.relative(root, target)
  if (relative === '' || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new NovelError('novel/invalid-path', `Scene file "${file}" is outside the project directory`)
  }
  return target
}

async function readTextOrEmpty(file: string): Promise<string> {
  try {
    return await fs.readFile(file, 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return ''
    throw error
  }
}

async function writeFileAtomic(file: string, text: string): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true })
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`
  await fs.writeFile(temporary, text, 'utf8')
  await fs.rename(temporary, file)
}

const locks = new Map<string, Promise<void>>()

/** Serialize mutations per project directory within this Host process. */
export async function withProjectLock<T>(dir: string, operation: () => Promise<T>): Promise<T> {
  const key = resolveProject(dir)
  const previous = locks.get(key) ?? Promise.resolve()
  let release!: () => void
  const gate = new Promise<void>((resolve) => { release = resolve })
  const tail = previous.catch(() => undefined).then(() => gate)
  locks.set(key, tail)
  await previous.catch(() => undefined)
  try {
    return await operation()
  } finally {
    release()
    if (locks.get(key) === tail) locks.delete(key)
  }
}

export async function projectRevision(dir: string): Promise<string> {
  const root = resolveProject(dir)
  const outline = await readOutline(root)
  const files = [NOVEL_FILE, OUTLINE_FILE, ...sceneFiles(outline)]
  const parts: string[] = []
  for (const file of files) {
    try {
      const stat = await fs.stat(path.resolve(root, file))
      parts.push(`${file}:${stat.size}:${stat.mtimeMs}`)
    } catch {
      parts.push(`${file}:missing`)
    }
  }
  return sha1(parts.sort().join('\n'))
}

export async function projectView(dir: string): Promise<ProjectView> {
  const root = resolveProject(dir)
  const [meta, outline] = await Promise.all([readMeta(root), readOutline(root)])
  let totalWords = 0
  let sceneCount = 0
  const volumes: OutlineView['volumes'] = []
  for (const volume of outline.volumes) {
    const chapters: OutlineView['volumes'][number]['chapters'] = []
    for (const chapter of volume.chapters) {
      const scenes: SceneView[] = []
      let chapterWords = 0
      for (const scene of chapter.scenes) {
        const file = resolveSceneFile(root, scene.file)
        let exists = false
        let text = ''
        try {
          const stat = await fs.stat(file)
          exists = stat.isFile()
          if (exists) text = await fs.readFile(file, 'utf8')
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
        }
        const words = countWords(text)
        totalWords += words
        chapterWords += words
        sceneCount += 1
        scenes.push({ ...scene, words, exists, revision: sha1(text) })
      }
      chapters.push({ ...chapter, scenes, words: chapterWords, sceneCount: scenes.length })
    }
    volumes.push({ ...volume, chapters })
  }
  const revision = await projectRevision(root)
  return {
    path: root,
    title: meta.title,
    meta,
    outline: { schema: outline.schema, volumes },
    totalWords,
    sceneCount,
    revision,
  }
}

export async function readScene(dir: string, sceneId: string): Promise<SceneContent> {
  const root = resolveProject(dir)
  const outline = await readOutline(root)
  const { scene } = findScene(outline, sceneId)
  const file = resolveSceneFile(root, scene.file)
  const text = await readTextOrEmpty(file)
  return { sceneId, title: scene.title, file: scene.file, text, revision: sha1(text), words: countWords(text) }
}

export interface WriteSceneResult {
  sceneId: string
  revision: string
  words: number
  updatedAt: string
}

export async function writeScene(
  dir: string,
  sceneId: string,
  text: string,
  baseRevision?: string,
): Promise<WriteSceneResult> {
  if (typeof text !== 'string') throw new NovelError('novel/invalid-input', 'text must be a string')
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    const { scene } = findScene(outline, sceneId)
    const file = resolveSceneFile(root, scene.file)
    const current = await readTextOrEmpty(file)
    const currentRevision = sha1(current)
    if (baseRevision !== undefined && baseRevision !== currentRevision) {
      throw new NovelError(
        'novel/conflict',
        'The scene changed on disk since it was read. Read it again before writing.',
        { currentRevision, baseRevision },
      )
    }
    await writeFileAtomic(file, text)
    return {
      sceneId,
      revision: sha1(text),
      words: countWords(text),
      updatedAt: new Date().toISOString(),
    }
  })
}

export async function updateScene(dir: string, sceneId: string, patch: ScenePatch): Promise<ProjectView> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    const { scene } = findScene(outline, sceneId)
    if (patch.title !== undefined) scene.title = patch.title
    if (patch.summary !== undefined) scene.summary = patch.summary
    if (patch.status !== undefined) scene.status = patch.status
    if (patch.pov !== undefined) scene.pov = patch.pov
    if (patch.characters !== undefined) scene.characters = patch.characters
    if (patch.targetWords !== undefined) scene.targetWords = patch.targetWords
    if (patch.conflict !== undefined) scene.conflict = patch.conflict
    if (patch.hook !== undefined) scene.hook = patch.hook
    if (patch.foreshadowing !== undefined) scene.foreshadowing = patch.foreshadowing
    if (patch.notes !== undefined) scene.notes = patch.notes
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
    return projectView(root)
  })
}

function nextSceneId(outline: Outline): string {
  let max = 0
  for (const volume of outline.volumes) {
    for (const chapter of volume.chapters) {
      for (const scene of chapter.scenes) {
        const match = /(\d+)$/.exec(scene.id)
        if (match) max = Math.max(max, Number(match[1]))
      }
    }
  }
  let next = max + 1
  const taken = new Set(outline.volumes.flatMap(volume => volume.chapters.flatMap(chapter => chapter.scenes.map(scene => scene.id))))
  while (taken.has(`s-${String(next).padStart(3, '0')}`)) next += 1
  return `s-${String(next).padStart(3, '0')}`
}

export async function addScene(dir: string, chapterId: string, title = '新场景'): Promise<{ sceneId: string; project: ProjectView }> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    let chapter: OutlineChapter | undefined
    for (const volume of outline.volumes) {
      chapter = volume.chapters.find(candidate => candidate.id === chapterId)
      if (chapter) break
    }
    if (!chapter) throw new NovelError('novel/chapter-not-found', `No chapter with id "${chapterId}"`)
    const sceneId = nextSceneId(outline)
    const scene: OutlineScene = {
      id: sceneId,
      title: title || '新场景',
      file: `manuscript/${sceneId}.md`,
      summary: '',
      status: 'draft',
    }
    chapter.scenes.push(scene)
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
    const file = resolveSceneFile(root, scene.file)
    await fs.mkdir(path.dirname(file), { recursive: true })
    try {
      await fs.access(file)
    } catch {
      await fs.writeFile(file, '', 'utf8')
    }
    return { sceneId, project: await projectView(root) }
  })
}

function nextChapterId(outline: Outline): string {
  const taken = new Set(outline.volumes.flatMap(volume => volume.chapters.map(chapter => chapter.id)))
  let next = taken.size + 1
  while (taken.has(`c-${String(next).padStart(3, '0')}`)) next += 1
  return `c-${String(next).padStart(3, '0')}`
}

export async function addChapter(dir: string, volumeId: string, title?: string): Promise<{ chapterId: string; project: ProjectView }> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    const volume = outline.volumes.find(candidate => candidate.id === volumeId)
    if (!volume) throw new NovelError('novel/volume-not-found', `No volume with id "${volumeId}"`)
    const chapterId = nextChapterId(outline)
    const chapter: OutlineChapter = {
      id: chapterId,
      title: title?.trim() || `第 ${volume.chapters.length + 1} 章`,
      status: 'draft',
      scenes: [],
    }
    volume.chapters.push(chapter)
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
    return { chapterId, project: await projectView(root) }
  })
}

export async function updateChapter(dir: string, chapterId: string, patch: ChapterPatch): Promise<ProjectView> {
  if (patch.title !== undefined && patch.title.trim() === '') {
    throw new NovelError('novel/invalid-input', 'Chapter title cannot be empty')
  }
  if (patch.targetWords !== undefined && (!Number.isFinite(patch.targetWords) || patch.targetWords < 0)) {
    throw new NovelError('novel/invalid-input', 'targetWords must be a non-negative number')
  }
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    const chapter = outline.volumes.flatMap(volume => volume.chapters).find(candidate => candidate.id === chapterId)
    if (!chapter) throw new NovelError('novel/chapter-not-found', `No chapter with id "${chapterId}"`)
    if (patch.title !== undefined) chapter.title = patch.title.trim()
    if (patch.summary !== undefined) chapter.summary = patch.summary
    if (patch.status !== undefined) chapter.status = patch.status
    if (patch.targetWords !== undefined) chapter.targetWords = patch.targetWords
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
    return projectView(root)
  })
}

export async function moveChapter(dir: string, chapterId: string, direction: 'up' | 'down'): Promise<ProjectView> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    for (const volume of outline.volumes) {
      const index = volume.chapters.findIndex(chapter => chapter.id === chapterId)
      if (index === -1) continue
      const target = direction === 'up' ? index - 1 : index + 1
      if (target < 0 || target >= volume.chapters.length) return projectView(root)
      const [moved] = volume.chapters.splice(index, 1)
      volume.chapters.splice(target, 0, moved!)
      await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
      return projectView(root)
    }
    throw new NovelError('novel/chapter-not-found', `No chapter with id "${chapterId}"`)
  })
}

export async function deleteChapter(dir: string, chapterId: string): Promise<ProjectView> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    for (const volume of outline.volumes) {
      const index = volume.chapters.findIndex(chapter => chapter.id === chapterId)
      if (index === -1) continue
      const [removed] = volume.chapters.splice(index, 1)
      await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
      for (const scene of removed?.scenes ?? []) {
        await fs.rm(resolveSceneFile(root, scene.file), { force: true })
      }
      return projectView(root)
    }
    throw new NovelError('novel/chapter-not-found', `No chapter with id "${chapterId}"`)
  })
}

function nextVolumeId(outline: Outline): string {
  const taken = new Set(outline.volumes.map(volume => volume.id))
  let next = taken.size + 1
  while (taken.has(`v-${String(next).padStart(3, '0')}`)) next += 1
  return `v-${String(next).padStart(3, '0')}`
}

export async function addVolume(dir: string, title?: string): Promise<{ volumeId: string; project: ProjectView }> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    const volumeId = nextVolumeId(outline)
    const volume: OutlineVolume = {
      id: volumeId,
      title: title?.trim() || `第 ${outline.volumes.length + 1} 卷`,
      status: 'draft',
      chapters: [],
    }
    outline.volumes.push(volume)
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
    return { volumeId, project: await projectView(root) }
  })
}

export async function updateVolume(dir: string, volumeId: string, patch: VolumePatch): Promise<ProjectView> {
  if (patch.title !== undefined && patch.title.trim() === '') {
    throw new NovelError('novel/invalid-input', 'Volume title cannot be empty')
  }
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    const volume = outline.volumes.find(candidate => candidate.id === volumeId)
    if (!volume) throw new NovelError('novel/volume-not-found', `No volume with id "${volumeId}"`)
    if (patch.title !== undefined) volume.title = patch.title.trim()
    if (patch.summary !== undefined) volume.summary = patch.summary
    if (patch.status !== undefined) volume.status = patch.status
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
    return projectView(root)
  })
}

export async function moveVolume(dir: string, volumeId: string, direction: 'up' | 'down'): Promise<ProjectView> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    const index = outline.volumes.findIndex(volume => volume.id === volumeId)
    if (index === -1) throw new NovelError('novel/volume-not-found', `No volume with id "${volumeId}"`)
    const target = direction === 'up' ? index - 1 : index + 1
    if (target < 0 || target >= outline.volumes.length) return projectView(root)
    const [moved] = outline.volumes.splice(index, 1)
    outline.volumes.splice(target, 0, moved!)
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
    return projectView(root)
  })
}

export async function deleteVolume(dir: string, volumeId: string): Promise<ProjectView> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    const index = outline.volumes.findIndex(volume => volume.id === volumeId)
    if (index === -1) throw new NovelError('novel/volume-not-found', `No volume with id "${volumeId}"`)
    const [removed] = outline.volumes.splice(index, 1)
    await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
    for (const scene of removed?.chapters.flatMap(chapter => chapter.scenes) ?? []) {
      await fs.rm(resolveSceneFile(root, scene.file), { force: true })
    }
    return projectView(root)
  })
}

export async function moveScene(dir: string, sceneId: string, direction: 'up' | 'down'): Promise<ProjectView> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    for (const volume of outline.volumes) {
      for (const chapter of volume.chapters) {
        const index = chapter.scenes.findIndex(scene => scene.id === sceneId)
        if (index === -1) continue
        const target = direction === 'up' ? index - 1 : index + 1
        if (target < 0 || target >= chapter.scenes.length) return projectView(root)
        const [moved] = chapter.scenes.splice(index, 1)
        chapter.scenes.splice(target, 0, moved!)
        await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
        return projectView(root)
      }
    }
    throw new NovelError('novel/scene-not-found', `No scene with id "${sceneId}"`)
  })
}

export async function deleteScene(dir: string, sceneId: string): Promise<ProjectView> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const outline = await readOutline(root)
    for (const volume of outline.volumes) {
      for (const chapter of volume.chapters) {
        const index = chapter.scenes.findIndex(scene => scene.id === sceneId)
        if (index === -1) continue
        const [removed] = chapter.scenes.splice(index, 1)
        await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
        if (removed) {
          const file = resolveSceneFile(root, removed.file)
          await fs.rm(file, { force: true })
        }
        return projectView(root)
      }
    }
    throw new NovelError('novel/scene-not-found', `No scene with id "${sceneId}"`)
  })
}

export async function createProject(dir: string, title?: string): Promise<ProjectView> {
  const root = resolveProject(dir)
  await fs.mkdir(root, { recursive: true })
  if (await isNovelProject(root)) return projectView(root)
  const meta: NovelMeta = { title: title?.trim() || path.basename(root), language: 'zh' }
  const outline: Outline = {
    schema: SCHEMA,
    volumes: [{
      id: 'v-001',
      title: '第一卷',
      chapters: [{
        id: 'c-001',
        title: '第一章',
        scenes: [{ id: 's-001', title: '场景一', file: 'manuscript/s-001.md', summary: '', status: 'draft' }],
      }],
    }],
  }
  await writeFileAtomic(path.join(root, NOVEL_FILE), yaml.dump(meta, { lineWidth: -1 }))
  await writeFileAtomic(path.join(root, OUTLINE_FILE), dumpOutline(outline))
  await writeFileAtomic(path.join(root, 'manuscript', 's-001.md'), '')
  await fs.mkdir(path.join(root, 'bible', 'characters'), { recursive: true })
  await fs.mkdir(path.join(root, 'notes'), { recursive: true })
  return projectView(root)
}

/**
 * Dedicated Novel Studio chat sessions are tracked in the project so they are
 * never mixed with the user's ordinary DSH conversations. The registry lives
 * under `.novel/` (derivable ancillary data).
 */
const CHAT_SESSIONS_FILE = '.novel/chat-sessions.json'

export interface ChatSessionRecord {
  sessionId: string
  createdAt: string
}

async function readChatSessions(root: string): Promise<ChatSessionRecord[]> {
  try {
    const text = await fs.readFile(path.join(root, CHAT_SESSIONS_FILE), 'utf8')
    const parsed = JSON.parse(text)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is ChatSessionRecord =>
        typeof item === 'object' && item !== null && typeof item.sessionId === 'string')
      .map(item => ({
        sessionId: item.sessionId,
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date(0).toISOString(),
      }))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    return []
  }
}

export async function listChatSessions(dir: string): Promise<ChatSessionRecord[]> {
  return readChatSessions(resolveProject(dir))
}

/** Read the project's AI configuration, falling back to defaults when absent or invalid. */
export async function readAiConfig(dir: string): Promise<AiConfig> {
  const root = resolveProject(dir)
  try {
    const text = await fs.readFile(path.join(root, AI_CONFIG_FILE), 'utf8')
    return normalizeAiConfig(JSON.parse(text))
  } catch {
    return normalizeAiConfig(undefined)
  }
}

/** Merge a partial config over the current one and persist it atomically. */
export async function writeAiConfig(dir: string, patch: unknown): Promise<AiConfig> {
  const root = resolveProject(dir)
  return withProjectLock(root, async () => {
    const current = await readAiConfig(root)
    const next = normalizeAiConfig(patch, current)
    await writeFileAtomic(path.join(root, AI_CONFIG_FILE), JSON.stringify(next, null, 2) + '\n')
    return next
  })
}

/** Read the project's workbench AI token usage; missing or corrupt files read as zeros. */
export async function readProjectUsage(dir: string): Promise<ProjectUsage> {
  const root = resolveProject(dir)
  try {
    const text = await fs.readFile(path.join(root, USAGE_FILE), 'utf8')
    return normalizeProjectUsage(JSON.parse(text))
  } catch {
    return emptyProjectUsage()
  }
}

/** Add one workbench model call's usage to the project totals and persist atomically. */
export async function recordProjectUsage(
  dir: string,
  feature: UsageFeature,
  usage: Partial<TokenUsageTotals>,
): Promise<ProjectUsage> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const current = await readProjectUsage(root)
    const next: ProjectUsage = {
      totals: addTokenUsage(current.totals, usage),
      byFeature: {
        ...current.byFeature,
        [feature]: addTokenUsage(current.byFeature[feature] ?? emptyTokenUsageTotals(), usage),
      },
      updatedAt: new Date().toISOString(),
    }
    await writeFileAtomic(path.join(root, USAGE_FILE), JSON.stringify(next, null, 2) + '\n')
    return next
  })
}

export async function addChatSession(dir: string, sessionId: string): Promise<ChatSessionRecord[]> {
  if (typeof sessionId !== 'string' || sessionId.trim() === '') {
    throw new NovelError('novel/invalid-input', 'sessionId is required')
  }
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const sessions = await readChatSessions(root)
    if (!sessions.some(record => record.sessionId === sessionId)) {
      sessions.push({ sessionId, createdAt: new Date().toISOString() })
      await writeFileAtomic(path.join(root, CHAT_SESSIONS_FILE), JSON.stringify(sessions, null, 2))
    }
    return sessions
  })
}

/**
 * Story anchors live in `.novel/anchors.json` (derivable ancillary data), kept
 * separate from the outline. A missing or corrupt file is treated as empty so
 * a broken anchor cache can never block the writing surface.
 */
async function readAnchors(root: string): Promise<Anchor[]> {
  try {
    const text = await fs.readFile(path.join(root, ANCHORS_FILE), 'utf8')
    const parsed = JSON.parse(text)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item): Anchor | null => {
        if (typeof item !== 'object' || item === null) return null
        const id = str(item.id)
        if (!id) return null
        const status = item.status === 'ready' || item.status === 'failed' || item.status === 'pending'
          ? item.status
          : 'pending'
        return {
          id,
          sceneId: str(item.sceneId),
          text: str(item.text),
          createdAt: str(item.createdAt) || new Date(0).toISOString(),
          summary: str(item.summary),
          characters: Array.isArray(item.characters)
            ? item.characters.filter((c): c is string => typeof c === 'string')
            : [],
          location: str(item.location),
          storyTime: str(item.storyTime),
          plotFunction: str(item.plotFunction),
          emotion: str(item.emotion),
          tags: Array.isArray(item.tags)
            ? item.tags.filter((t): t is string => typeof t === 'string')
            : [],
          status,
          ...(typeof item.error === 'string' ? { error: item.error } : {}),
        }
      })
      .filter((anchor): anchor is Anchor => anchor !== null)
  } catch {
    return []
  }
}

async function writeAnchors(root: string, anchors: Anchor[]): Promise<void> {
  await writeFileAtomic(path.join(root, ANCHORS_FILE), JSON.stringify(anchors, null, 2))
}

function nextAnchorId(anchors: Anchor[]): string {
  let max = 0
  for (const anchor of anchors) {
    const match = /(\d+)$/.exec(anchor.id)
    if (match) max = Math.max(max, Number(match[1]))
  }
  let next = max + 1
  const taken = new Set(anchors.map(anchor => anchor.id))
  while (taken.has(`a-${String(next).padStart(3, '0')}`)) next += 1
  return `a-${String(next).padStart(3, '0')}`
}

export async function listAnchors(dir: string): Promise<Anchor[]> {
  return withProjectLock(dir, async () => readAnchors(resolveProject(dir)))
}

export async function addAnchor(
  dir: string,
  anchor: Omit<Anchor, 'id' | 'createdAt'>,
): Promise<{ anchor: Anchor; project: ProjectView }> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const anchors = await readAnchors(root)
    const created: Anchor = {
      ...anchor,
      id: nextAnchorId(anchors),
      createdAt: new Date().toISOString(),
    }
    anchors.push(created)
    if (anchors.length > MAX_ANCHORS) anchors.splice(0, anchors.length - MAX_ANCHORS)
    await writeAnchors(root, anchors)
    return { anchor: created, project: await projectView(root) }
  })
}

export async function updateAnchor(
  dir: string,
  id: string,
  patch: AnchorPatch,
): Promise<{ anchor: Anchor; project: ProjectView }> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const anchors = await readAnchors(root)
    const index = anchors.findIndex(anchor => anchor.id === id)
    if (index === -1) throw new NovelError('novel/anchor-not-found', `No anchor with id "${id}"`)
    const updated: Anchor = { ...anchors[index]!, ...patch, id }
    anchors[index] = updated
    await writeAnchors(root, anchors)
    return { anchor: updated, project: await projectView(root) }
  })
}

export async function deleteAnchor(dir: string, id: string): Promise<{ project: ProjectView }> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const anchors = await readAnchors(root)
    const index = anchors.findIndex(anchor => anchor.id === id)
    if (index === -1) throw new NovelError('novel/anchor-not-found', `No anchor with id "${id}"`)
    anchors.splice(index, 1)
    await writeAnchors(root, anchors)
    return { project: await projectView(root) }
  })
}

async function readCompanionComments(root: string): Promise<CompanionComment[]> {
  try {
    const text = await fs.readFile(path.join(root, COMPANION_FILE), 'utf8')
    const parsed = JSON.parse(text)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item): CompanionComment | null => {
        if (typeof item !== 'object' || item === null) return null
        const id = str(item.id)
        if (!id) return null
        return {
          id,
          sceneId: str(item.sceneId),
          actionId: str(item.actionId),
          actionLabel: str(item.actionLabel),
          paragraph: str(item.paragraph),
          text: str(item.text),
          createdAt: str(item.createdAt) || new Date(0).toISOString(),
        }
      })
      .filter((comment): comment is CompanionComment => comment !== null)
  } catch {
    return []
  }
}

async function writeCompanionComments(root: string, comments: CompanionComment[]): Promise<void> {
  await writeFileAtomic(path.join(root, COMPANION_FILE), JSON.stringify(comments, null, 2))
}

function nextCompanionCommentId(comments: CompanionComment[]): string {
  let max = 0
  for (const comment of comments) {
    const match = /(\d+)$/.exec(comment.id)
    if (match) max = Math.max(max, Number(match[1]))
  }
  let next = max + 1
  const taken = new Set(comments.map(comment => comment.id))
  while (taken.has(`c-${String(next).padStart(3, '0')}`)) next += 1
  return `c-${String(next).padStart(3, '0')}`
}

export async function listCompanionComments(dir: string): Promise<CompanionComment[]> {
  return withProjectLock(dir, async () => readCompanionComments(resolveProject(dir)))
}

export async function addCompanionComment(
  dir: string,
  input: Omit<CompanionComment, 'id' | 'createdAt'>,
): Promise<{ comment: CompanionComment }> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const comments = await readCompanionComments(root)
    const created: CompanionComment = {
      ...input,
      id: nextCompanionCommentId(comments),
      createdAt: new Date().toISOString(),
    }
    comments.push(created)
    if (comments.length > MAX_COMPANION_COMMENTS) comments.splice(0, comments.length - MAX_COMPANION_COMMENTS)
    await writeCompanionComments(root, comments)
    return { comment: created }
  })
}

export async function deleteCompanionComment(dir: string, id: string): Promise<{ deleted: boolean }> {
  return withProjectLock(dir, async () => {
    const root = resolveProject(dir)
    const comments = await readCompanionComments(root)
    const index = comments.findIndex(comment => comment.id === id)
    if (index === -1) throw new NovelError('novel/comment-not-found', `No companion comment with id "${id}"`)
    comments.splice(index, 1)
    await writeCompanionComments(root, comments)
    return { deleted: true }
  })
}
