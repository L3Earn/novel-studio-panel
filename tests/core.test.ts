import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {
  addAnchor,
  addChapter,
  addScene,
  addVolume,
  countWords,
  createProject,
  deleteAnchor,
  deleteChapter,
  deleteScene,
  deleteVolume,
  listAnchors,
  moveChapter,
  moveScene,
  moveVolume,
  projectView,
  readScene,
  updateAnchor,
  updateChapter,
  updateScene,
  updateVolume,
  writeScene,
} from '../src/core.ts'

test('countWords counts CJK characters and Latin tokens', () => {
  assert.equal(countWords('你好 world'), 3)
  assert.equal(countWords('一行，两行。'), 4)
  assert.equal(countWords(''), 0)
})

test('project lifecycle: create, write, conflict, update, add scene', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-core-'))
  try {
    const created = await createProject(dir, '测试小说')
    assert.equal(created.title, '测试小说')
    assert.equal(created.sceneCount, 1)
    assert.equal(created.outline.volumes[0].chapters[0].scenes[0].id, 's-001')
    assert.equal(created.totalWords, 0)

    const first = await readScene(dir, 's-001')
    assert.equal(first.text, '')

    const written = await writeScene(dir, 's-001', '你好 world', first.revision)
    assert.equal(written.words, 3)
    assert.notEqual(written.revision, first.revision)

    await assert.rejects(
      writeScene(dir, 's-001', 'stale write', first.revision),
      (error: any) => error.code === 'novel/conflict',
    )

    const view = await projectView(dir)
    assert.equal(view.totalWords, 3)

    const updated = await updateScene(dir, 's-001', { title: '开场', status: 'writing' })
    const scene = updated.outline.volumes[0].chapters[0].scenes[0]
    assert.equal(scene.title, '开场')
    assert.equal(scene.status, 'writing')

    const added = await addScene(dir, 'c-001', '第二幕')
    assert.equal(added.sceneId, 's-002')
    assert.equal(added.project.sceneCount, 2)
    await stat(path.join(dir, 'manuscript', 's-002.md'))

    const chapter = await addChapter(dir, 'v-001')
    assert.equal(chapter.chapterId, 'c-002')
    assert.equal(chapter.project.outline.volumes[0].chapters.length, 2)
    const renamedChapter = await updateChapter(dir, chapter.chapterId, { title: '改名后的章', summary: '章节摘要', status: 'writing', targetWords: 100 })
    assert.equal(renamedChapter.outline.volumes[0].chapters[1].title, '改名后的章')
    assert.equal(renamedChapter.outline.volumes[0].chapters[1].summary, '章节摘要')
    assert.equal(renamedChapter.outline.volumes[0].chapters[1].status, 'writing')
    assert.equal(renamedChapter.outline.volumes[0].chapters[1].targetWords, 100)

    const movedChapter = await moveChapter(dir, chapter.chapterId, 'up')
    assert.equal(movedChapter.outline.volumes[0].chapters[0].id, chapter.chapterId)
    const deletedChapter = await deleteChapter(dir, chapter.chapterId)
    assert.equal(deletedChapter.outline.volumes[0].chapters.length, 1)
    assert.equal(deletedChapter.sceneCount, 2)

    const moved = await moveScene(dir, 's-002', 'up')
    assert.deepEqual(moved.outline.volumes[0].chapters[0].scenes.map(scene => scene.id), ['s-002', 's-001'])
    const afterDelete = await deleteScene(dir, 's-002')
    assert.deepEqual(afterDelete.outline.volumes[0].chapters[0].scenes.map(scene => scene.id), ['s-001'])
    await assert.rejects(stat(path.join(dir, 'manuscript', 's-002.md')))

    const reread = await readScene(dir, 's-001')
    assert.equal(reread.text, '你好 world')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('a non-project directory reports not-a-project', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-empty-'))
  try {
    await assert.rejects(projectView(dir), (error: any) => error.code === 'novel/not-a-project')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('deep scene fields are applied and survive a reload', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-deep-'))
  try {
    await createProject(dir, '深层字段')
    const updated = await updateScene(dir, 's-001', {
      conflict: '中心冲突',
      hook: '悬念钩子',
      foreshadowing: '埋下的伏笔',
      notes: '自由笔记',
    })
    const scene = updated.outline.volumes[0].chapters[0].scenes[0]
    assert.equal(scene.conflict, '中心冲突')
    assert.equal(scene.hook, '悬念钩子')
    assert.equal(scene.foreshadowing, '埋下的伏笔')
    assert.equal(scene.notes, '自由笔记')

    // normalizeOutline must preserve the fields when re-reading from disk.
    const reloaded = await projectView(dir)
    const reread = reloaded.outline.volumes[0].chapters[0].scenes[0]
    assert.equal(reread.conflict, '中心冲突')
    assert.equal(reread.hook, '悬念钩子')
    assert.equal(reread.foreshadowing, '埋下的伏笔')
    assert.equal(reread.notes, '自由笔记')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('volume lifecycle: add, update, move and delete (with prose cleanup)', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-volume-'))
  try {
    await createProject(dir, '卷生命周期')

    const added = await addVolume(dir)
    assert.equal(added.volumeId, 'v-002')
    assert.equal(added.project.outline.volumes.length, 2)
    assert.equal(added.project.outline.volumes[1].title, '第 2 卷')
    assert.equal(added.project.outline.volumes[1].status, 'draft')

    const named = await addVolume(dir, '终卷')
    assert.equal(named.volumeId, 'v-003')
    assert.equal(named.project.outline.volumes[2].title, '终卷')

    const updated = await updateVolume(dir, 'v-003', { title: '第三卷', summary: '卷摘要', status: 'writing' })
    const v3 = updated.outline.volumes[2]
    assert.equal(v3.title, '第三卷')
    assert.equal(v3.summary, '卷摘要')
    assert.equal(v3.status, 'writing')

    // volume status survives a reload.
    assert.equal((await projectView(dir)).outline.volumes[2].status, 'writing')

    const movedUp = await moveVolume(dir, 'v-003', 'up')
    assert.deepEqual(movedUp.outline.volumes.map(volume => volume.id), ['v-001', 'v-003', 'v-002'])
    const movedDown = await moveVolume(dir, 'v-003', 'down')
    assert.deepEqual(movedDown.outline.volumes.map(volume => volume.id), ['v-001', 'v-002', 'v-003'])

    // Put prose beneath v-003 so deleteVolume must remove it.
    const chapter = await addChapter(dir, 'v-003')
    const scene = await addScene(dir, chapter.chapterId)
    await writeScene(dir, scene.sceneId, '将被删除的正文')
    const proseFile = path.join(dir, 'manuscript', `${scene.sceneId}.md`)
    await stat(proseFile)

    const afterDelete = await deleteVolume(dir, 'v-003')
    assert.deepEqual(afterDelete.outline.volumes.map(volume => volume.id), ['v-001', 'v-002'])
    assert.equal(afterDelete.sceneCount, 1)
    await assert.rejects(stat(proseFile))

    await assert.rejects(
      deleteVolume(dir, 'v-003'),
      (error: any) => error.code === 'novel/volume-not-found',
    )
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

const sampleAnchor = {
  sceneId: 's-001',
  text: '她推开门，雨声涌进来。',
  summary: '她走进雨夜',
  characters: ['她'],
  location: '旧宅门口',
  storyTime: '深夜',
  plotFunction: 'transition',
  emotion: '忐忑',
  tags: ['雨', '门'],
  status: 'ready' as const,
}

test('anchor lifecycle: add, list, update and delete with sequential ids', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-anchors-'))
  try {
    await createProject(dir, '锚点测试')
    assert.deepEqual(await listAnchors(dir), [])

    const first = await addAnchor(dir, sampleAnchor)
    assert.equal(first.anchor.id, 'a-001')
    assert.match(first.anchor.createdAt, /^\d{4}-\d{2}-\d{2}T/)
    assert.equal(first.anchor.summary, '她走进雨夜')
    assert.deepEqual(first.anchor.characters, ['她'])
    assert.equal(first.project.sceneCount, 1)

    const second = await addAnchor(dir, { ...sampleAnchor, status: 'failed', error: 'model down' })
    assert.equal(second.anchor.id, 'a-002')
    assert.equal(second.anchor.status, 'failed')
    assert.equal(second.anchor.error, 'model down')

    assert.deepEqual((await listAnchors(dir)).map(anchor => anchor.id), ['a-001', 'a-002'])

    const updated = await updateAnchor(dir, 'a-002', { status: 'ready', summary: '修正后的摘要', error: undefined })
    assert.equal(updated.anchor.id, 'a-002')
    assert.equal(updated.anchor.status, 'ready')
    assert.equal(updated.anchor.summary, '修正后的摘要')
    assert.equal((await listAnchors(dir))[1]!.summary, '修正后的摘要')

    const deleted = await deleteAnchor(dir, 'a-001')
    assert.equal(deleted.project.path, path.resolve(dir))
    assert.deepEqual((await listAnchors(dir)).map(anchor => anchor.id), ['a-002'])

    await assert.rejects(
      updateAnchor(dir, 'a-001', { summary: 'x' }),
      (error: any) => error.code === 'novel/anchor-not-found',
    )
    await assert.rejects(
      deleteAnchor(dir, 'a-001'),
      (error: any) => error.code === 'novel/anchor-not-found',
    )
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('anchors are bounded to 500 entries and keep the newest ids', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-anchors-bound-'))
  try {
    await createProject(dir)
    await mkdir(path.join(dir, '.novel'), { recursive: true })
    const seed = Array.from({ length: 500 }, (_, index) => ({
      ...sampleAnchor,
      id: `a-${String(index + 1).padStart(3, '0')}`,
      createdAt: new Date(0).toISOString(),
      text: `passage ${index}`,
    }))
    await writeFile(path.join(dir, '.novel', 'anchors.json'), JSON.stringify(seed))

    const added = await addAnchor(dir, sampleAnchor)
    assert.equal(added.anchor.id, 'a-501')
    const all = await listAnchors(dir)
    assert.equal(all.length, 500)
    assert.equal(all[0]!.id, 'a-002')
    assert.equal(all[499]!.id, 'a-501')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
