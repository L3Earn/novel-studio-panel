/**
 * Binder tree (Scrivener-style outline) pure logic: filtering, expansion and
 * flattening into visible single-line rows. No React, no DOM.
 */

export const BINDER_ROOT_ID = '__root__'

export type BinderFilter = 'all' | 'draft' | 'writing' | 'done'
export type BinderKind = 'project' | 'volume' | 'chapter' | 'scene'

export interface BinderScene {
  id: string
  title: string
  summary?: string
  status?: string
  pov?: string
  characters?: string[]
  targetWords?: number
  conflict?: string
  hook?: string
  foreshadowing?: string
  notes?: string
  words?: number
}

export interface BinderChapter {
  id: string
  title: string
  summary?: string
  status?: string
  targetWords?: number
  words?: number
  sceneCount?: number
  scenes: BinderScene[]
}

export interface BinderVolume {
  id: string
  title: string
  summary?: string
  status?: string
  chapters: BinderChapter[]
}

export interface BinderProject {
  path: string
  title: string
  outline: { volumes: BinderVolume[] }
}

interface BinderRowBase {
  key: string
  id: string
  title: string
  depth: number
  parentId: string | null
  hasChildren: boolean
  expanded: boolean
  status?: string
  matched: boolean
}

export type BinderRow =
  | (BinderRowBase & { kind: 'project'; node: BinderProject })
  | (BinderRowBase & { kind: 'volume'; node: BinderVolume })
  | (BinderRowBase & { kind: 'chapter'; node: BinderChapter })
  | (BinderRowBase & { kind: 'scene'; node: BinderScene })

export interface BinderOptions {
  collapsed?: Iterable<string>
  query?: string
  filter?: BinderFilter
}

function joinText(...values: Array<string | string[] | number | undefined | null>): string {
  return values
    .flatMap(value => (Array.isArray(value) ? value : [value]))
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function sceneText(scene: BinderScene): string {
  return joinText(
    scene.title, scene.summary, scene.pov, scene.characters,
    scene.conflict, scene.hook, scene.foreshadowing, scene.notes,
  )
}

function chapterText(chapter: BinderChapter): string {
  return joinText(chapter.title, chapter.summary)
}

function volumeText(volume: BinderVolume): string {
  return joinText(volume.title, volume.summary)
}

/**
 * Flatten the project outline into visible binder rows. While filtering, every
 * surviving branch is expanded so matches are visible; otherwise the `collapsed`
 * set decides which folders are closed.
 */
export function buildBinderRows(project: BinderProject, options: BinderOptions = {}): BinderRow[] {
  const query = (options.query ?? '').trim().toLowerCase()
  const filter = options.filter ?? 'all'
  const filtering = query !== '' || filter !== 'all'
  const collapsed = new Set(options.collapsed ?? [])
  const matchesQuery = (text: string) => query === '' || text.includes(query)
  const sceneVisible = (scene: BinderScene) =>
    matchesQuery(sceneText(scene)) && (filter === 'all' || (scene.status ?? 'draft') === filter)

  const rows: BinderRow[] = []
  const projectMatched = matchesQuery(project.title.toLowerCase())
  const rootHasChildren = project.outline.volumes.length > 0
  const rootExpanded = !rootHasChildren ? false : filtering || !collapsed.has(BINDER_ROOT_ID)
  rows.push({
    key: BINDER_ROOT_ID,
    id: BINDER_ROOT_ID,
    kind: 'project',
    node: project,
    title: project.title,
    depth: 0,
    parentId: null,
    hasChildren: rootHasChildren,
    expanded: rootExpanded,
    matched: projectMatched,
  })
  if (!rootExpanded) return rows

  for (const volume of project.outline.volumes) {
    const chapterViews: Array<{ chapter: BinderChapter; scenes: BinderScene[]; matched: boolean }> = []
    for (const chapter of volume.chapters) {
      const scenes = chapter.scenes.filter(sceneVisible)
      const matched = matchesQuery(chapterText(chapter))
      if (!filtering || matched || scenes.length > 0) {
        chapterViews.push({ chapter, scenes, matched })
      }
    }
    const volumeMatched = matchesQuery(volumeText(volume))
    if (filtering && !volumeMatched && chapterViews.length === 0) continue
    const volumeHasChildren = chapterViews.length > 0
    const volumeExpanded = !volumeHasChildren ? false : filtering || !collapsed.has(volume.id)
    rows.push({
      key: volume.id,
      id: volume.id,
      kind: 'volume',
      node: volume,
      title: volume.title,
      depth: 1,
      parentId: BINDER_ROOT_ID,
      hasChildren: volumeHasChildren,
      expanded: volumeExpanded,
      status: volume.status,
      matched: volumeMatched,
    })
    if (!volumeExpanded) continue
    for (const { chapter, scenes, matched } of chapterViews) {
      const chapterHasChildren = scenes.length > 0
      const chapterExpanded = !chapterHasChildren ? false : filtering || !collapsed.has(chapter.id)
      rows.push({
        key: chapter.id,
        id: chapter.id,
        kind: 'chapter',
        node: chapter,
        title: chapter.title,
        depth: 2,
        parentId: volume.id,
        hasChildren: chapterHasChildren,
        expanded: chapterExpanded,
        status: chapter.status,
        matched,
      })
      if (!chapterExpanded) continue
      for (const scene of scenes) {
        rows.push({
          key: scene.id,
          id: scene.id,
          kind: 'scene',
          node: scene,
          title: scene.title,
          depth: 3,
          parentId: chapter.id,
          hasChildren: false,
          expanded: false,
          status: scene.status,
          matched: matchesQuery(sceneText(scene)),
        })
      }
    }
  }
  return rows
}

/** Every folder id that can be collapsed (volumes and chapters). */
export function collapsibleBinderIds(project: BinderProject): string[] {
  const ids: string[] = []
  for (const volume of project.outline.volumes) {
    ids.push(volume.id)
    for (const chapter of volume.chapters) ids.push(chapter.id)
  }
  return ids
}

export function isBinderFiltering(query: string, filter: BinderFilter): boolean {
  return query.trim() !== '' || filter !== 'all'
}
