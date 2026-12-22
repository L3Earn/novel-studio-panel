import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  BINDER_ROOT_ID,
  buildBinderRows,
  collapsibleBinderIds,
  type BinderProject,
} from '../src/binder.ts'

const project: BinderProject = {
  path: '/tmp/novel',
  title: '迷雾',
  outline: {
    volumes: [
      {
        id: 'v1',
        title: '第一卷',
        summary: '开端',
        status: 'writing',
        chapters: [
          {
            id: 'c1',
            title: '第一章',
            summary: '初遇',
            status: 'draft',
            scenes: [
              { id: 's1', title: '夜谈', status: 'done', pov: '林', notes: '伏笔', characters: ['林', '周'] },
              { id: 's2', title: '初遇', status: 'draft', summary: '雨夜' },
            ],
          },
          {
            id: 'c2',
            title: '第二章',
            status: 'done',
            scenes: [
              { id: 's3', title: '尾声', status: 'writing' },
            ],
          },
        ],
      },
      {
        id: 'v2',
        title: '第二卷',
        chapters: [
          { id: 'c3', title: '第三章', scenes: [] },
        ],
      },
    ],
  },
}

test('binder flattens project, volumes, chapters and scenes with depths', () => {
  const rows = buildBinderRows(project)
  assert.deepEqual(rows.map(row => [row.kind, row.id, row.depth]), [
    ['project', BINDER_ROOT_ID, 0],
    ['volume', 'v1', 1],
    ['chapter', 'c1', 2],
    ['scene', 's1', 3],
    ['scene', 's2', 3],
    ['chapter', 'c2', 2],
    ['scene', 's3', 3],
    ['volume', 'v2', 1],
    ['chapter', 'c3', 2],
  ])
  const chapter = rows.find(row => row.id === 'c1')!
  assert.equal(chapter.hasChildren, true)
  assert.equal(chapter.expanded, true)
  const scene = rows.find(row => row.id === 's1')!
  assert.equal(scene.hasChildren, false)
  assert.equal(scene.expanded, false)
  assert.equal(rows.find(row => row.id === 'c3')!.hasChildren, false)
})

test('collapsed folders hide their descendants', () => {
  const collapsedVolume = buildBinderRows(project, { collapsed: ['v1'] })
  assert.deepEqual(collapsedVolume.map(row => row.id), [BINDER_ROOT_ID, 'v1', 'v2', 'c3'])
  assert.equal(collapsedVolume.find(row => row.id === 'v1')!.expanded, false)

  const collapsedChapter = buildBinderRows(project, { collapsed: ['c1'] })
  assert.deepEqual(collapsedChapter.map(row => row.id), [
    BINDER_ROOT_ID, 'v1', 'c1', 'c2', 's3', 'v2', 'c3',
  ])

  const collapsedRoot = buildBinderRows(project, { collapsed: [BINDER_ROOT_ID] })
  assert.deepEqual(collapsedRoot.map(row => row.id), [BINDER_ROOT_ID])
})

test('search matches scene deep fields and auto-expands collapsed branches', () => {
  const rows = buildBinderRows(project, { collapsed: ['v1', 'c1'], query: '伏笔' })
  assert.deepEqual(rows.map(row => row.id), [BINDER_ROOT_ID, 'v1', 'c1', 's1'])
  assert.equal(rows.find(row => row.id === 's1')!.matched, true)
  assert.equal(rows.find(row => row.id === 'v1')!.expanded, true)
  assert.equal(rows.find(row => row.id === 'c1')!.expanded, true)

  // Chapter title match keeps the chapter even when no scene matches.
  const byChapter = buildBinderRows(project, { query: '第二章' })
  assert.deepEqual(byChapter.map(row => row.id), [BINDER_ROOT_ID, 'v1', 'c2'])
  assert.equal(byChapter.find(row => row.id === 'c2')!.hasChildren, false)

  // Volume title match keeps the volume; non-matching empty chapters stay hidden.
  const byVolume = buildBinderRows(project, { query: '第二卷' })
  assert.deepEqual(byVolume.map(row => row.id), [BINDER_ROOT_ID, 'v2'])

  const noMatch = buildBinderRows(project, { query: '不存在' })
  assert.deepEqual(noMatch.map(row => row.id), [BINDER_ROOT_ID])
})

test('status filter keeps folders and narrows scenes', () => {
  const rows = buildBinderRows(project, { filter: 'draft', collapsed: ['c1'] })
  assert.deepEqual(rows.map(row => row.id), [
    BINDER_ROOT_ID, 'v1', 'c1', 's2', 'c2', 'v2', 'c3',
  ])
  const done = buildBinderRows(project, { filter: 'done' })
  assert.deepEqual(done.map(row => row.id), [
    BINDER_ROOT_ID, 'v1', 'c1', 's1', 'c2', 'v2', 'c3',
  ])
})

test('collapsibleBinderIds lists volumes and chapters only', () => {
  assert.deepEqual(collapsibleBinderIds(project), ['v1', 'c1', 'c2', 'v2', 'c3'])
})
