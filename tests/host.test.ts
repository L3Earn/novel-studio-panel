import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { apply } from '../src/host.ts'

function mountHost(cwd?: string, services: Record<string, any> = {}) {
  let rpcHandler: ((endpoint: string, payload: any) => Promise<any>) | undefined
  const tools = new Map<string, any>()
  const ctx = {
    effect(fn: () => any) { return fn() },
    connection: { rpc: { handle(_channel: string, handler: any) { rpcHandler = handler; return async () => {} } } },
    tools: { register(tool: any) { tools.set(tool.name, tool); return () => {} } },
    get(name: string) {
      if (name in services) return services[name]
      if (name === 'workingDirectory' && cwd !== undefined) {
        return { ensure: async () => cwd }
      }
      return undefined
    },
  }
  apply(ctx as any)
  assert.ok(rpcHandler, 'rpc handler registered')
  return {
    rpc: (endpoint: string, payload: unknown) => rpcHandler!(endpoint, payload),
    tools,
  }
}

test('RPC and agent tools share one operation layer', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-'))
  try {
    const host = mountHost(dir)

    const created = await host.rpc('project/create', { path: dir, title: '工具测试' })
    assert.equal(created.ok, true)
    assert.equal(created.value.title, '工具测试')

    const readTool = host.tools.get('novel_read')
    const updateTool = host.tools.get('novel_update')
    assert.ok(readTool)
    assert.ok(updateTool)

    const overview = await readTool.execute({ what: 'project' }, { agent: { id: 'a1' }, signal: new AbortController().signal })
    assert.equal(overview.sceneCount, 1)

    const scene = await readTool.execute({ what: 'scene', sceneId: 's-001' }, { agent: { id: 'a1' }, signal: new AbortController().signal })
    assert.equal(scene.revision, overview.outline.volumes[0].chapters[0].scenes[0].revision)

    const written = await updateTool.execute(
      { action: 'scene.write', sceneId: 's-001', text: 'Agent 写的一句。', baseRevision: scene.revision },
      { agent: { id: 'a1' }, signal: new AbortController().signal },
    )
    assert.equal(written.words, 5)

    const viaUi = await host.rpc('scene/read', { path: dir, sceneId: 's-001' })
    assert.equal(viaUi.ok, true)
    assert.equal(viaUi.value.text, 'Agent 写的一句。')

    const stale = await host.rpc('scene/write', { path: dir, sceneId: 's-001', text: 'stale', baseRevision: scene.revision })
    assert.equal(stale.ok, false)
    assert.equal(stale.error.code, 'novel/conflict')

    const renamed = await updateTool.execute(
      { action: 'scene.update', sceneId: 's-001', patch: { title: '新标题', status: 'done' } },
      { agent: { id: 'a1' }, signal: new AbortController().signal },
    )
    assert.equal(renamed.outline.volumes[0].chapters[0].scenes[0].title, '新标题')

    const added = await updateTool.execute(
      { action: 'scene.add', chapterId: 'c-001', title: '工具新增' },
      { agent: { id: 'a1' }, signal: new AbortController().signal },
    )
    assert.equal(added.sceneId, 's-002')

    const missing = await host.rpc('project/open', { path: path.join(dir, 'nope') })
    assert.equal(missing.ok, false)
    assert.equal(missing.error.code, 'novel/not-a-project')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('volume operations work through RPC and agent tools', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-volume-'))
  try {
    const host = mountHost(dir)
    const exec = { agent: { id: 'a1' }, signal: new AbortController().signal }
    const created = await host.rpc('project/create', { path: dir, title: '工具卷' })
    assert.equal(created.ok, true)

    // RPC: addVolume / updateVolume / moveVolume / deleteVolume
    const rpcAdd = await host.rpc('outline/addVolume', { path: dir })
    assert.equal(rpcAdd.ok, true)
    assert.equal(rpcAdd.value.volumeId, 'v-002')
    assert.equal(rpcAdd.value.project.outline.volumes.length, 2)

    const rpcUpdate = await host.rpc('outline/updateVolume', {
      path: dir, volumeId: 'v-002', patch: { title: '第二卷', summary: '摘要', status: 'writing' },
    })
    assert.equal(rpcUpdate.ok, true)
    assert.equal(rpcUpdate.value.outline.volumes[1].title, '第二卷')
    assert.equal(rpcUpdate.value.outline.volumes[1].status, 'writing')

    const rpcMove = await host.rpc('outline/moveVolume', { path: dir, volumeId: 'v-002', direction: 'up' })
    assert.equal(rpcMove.ok, true)
    assert.deepEqual(rpcMove.value.outline.volumes.map((v: any) => v.id), ['v-002', 'v-001'])

    // Agent tool: volume.add / update / move / delete
    const updateTool = host.tools.get('novel_update')
    const toolAdd = await updateTool.execute({ action: 'volume.add', volumeTitle: '工具新增卷' }, exec)
    assert.equal(toolAdd.volumeId, 'v-003')
    assert.equal(toolAdd.outline.volumes[2].title, '工具新增卷')

    const toolUpdate = await updateTool.execute(
      { action: 'volume.update', volumeId: 'v-003', patch: { title: '第三卷', status: 'done' } },
      exec,
    )
    assert.equal(toolUpdate.outline.volumes[2].title, '第三卷')
    assert.equal(toolUpdate.outline.volumes[2].status, 'done')

    const toolMove = await updateTool.execute(
      { action: 'volume.move', volumeId: 'v-003', direction: 'up' },
      exec,
    )
    assert.deepEqual(toolMove.outline.volumes.map((v: any) => v.id), ['v-002', 'v-003', 'v-001'])

    const toolDelete = await updateTool.execute({ action: 'volume.delete', volumeId: 'v-002' }, exec)
    assert.deepEqual(toolDelete.outline.volumes.map((v: any) => v.id), ['v-003', 'v-001'])

    // Deep scene fields through the agent tool and RPC.
    const sceneUpdate = await updateTool.execute(
      {
        action: 'scene.update',
        sceneId: 's-001',
        patch: { conflict: '冲突', hook: '钩子', foreshadowing: '伏笔', notes: '笔记' },
      },
      exec,
    )
    const scene = sceneUpdate.outline.volumes[1].chapters[0].scenes[0]
    assert.equal(scene.conflict, '冲突')
    assert.equal(scene.hook, '钩子')
    assert.equal(scene.foreshadowing, '伏笔')
    assert.equal(scene.notes, '笔记')

    const rpcDelete = await host.rpc('outline/deleteVolume', { path: dir, volumeId: 'v-003' })
    assert.equal(rpcDelete.ok, true)
    assert.deepEqual(rpcDelete.value.outline.volumes.map((v: any) => v.id), ['v-001'])

    const missing = await host.rpc('outline/updateVolume', { path: dir, volumeId: 'nope', patch: {} })
    assert.equal(missing.ok, false)
    assert.equal(missing.error.code, 'novel/volume-not-found')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

function mockServices(json: string) {
  const llm = {
    resolveCallConfig: async (config: any) => ({ ...config }),
    stream: async function* (_request: any) {
      yield { type: 'text-delta', text: `Here you go:\n\`\`\`json\n${json}\n\`\`\`` }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }
  const agentDefaultModel = { currentSelection: () => ({ provider: 'mock', model: 'mock-anchor' }) }
  return { llm, agentDefaultModel }
}

test('anchor RPC endpoints parse coordinates through the Host model route', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-anchors-'))
  try {
    const host = mountHost(dir, mockServices(JSON.stringify({
      summary: '她走进雨夜',
      characters: ['她', '邮差'],
      location: '旧宅门口',
      storyTime: '深夜',
      plotFunction: 'transition',
      emotion: '忐忑',
      tags: ['雨', '门'],
    })))
    const exec = { agent: { id: 'a1' }, signal: new AbortController().signal }
    assert.equal((await host.rpc('project/create', { path: dir, title: '锚点宿主' })).ok, true)

    const added = await host.rpc('anchor/add', { path: dir, sceneId: 's-001', text: '她推开门，雨声涌进来。' })
    assert.equal(added.ok, true)
    const anchor = added.value.anchor
    assert.equal(anchor.status, 'ready')
    assert.equal(anchor.id, 'a-001')
    assert.equal(anchor.sceneId, 's-001')
    assert.equal(anchor.summary, '她走进雨夜')
    assert.deepEqual(anchor.characters, ['她', '邮差'])
    assert.equal(anchor.location, '旧宅门口')
    assert.deepEqual(anchor.tags, ['雨', '门'])
    assert.equal(anchor.error, undefined)

    const listed = await host.rpc('anchor/list', { path: dir })
    assert.equal(listed.ok, true)
    assert.equal(listed.value.anchors.length, 1)

    const updated = await host.rpc('anchor/update', { path: dir, id: anchor.id, patch: { summary: '改写摘要' } })
    assert.equal(updated.ok, true)
    assert.equal(updated.value.anchor.summary, '改写摘要')

    // Agent tools see the same anchors and can delete them.
    const readTool = host.tools.get('novel_read')
    const anchorsFromTool = await readTool.execute({ what: 'anchors' }, exec)
    assert.equal(anchorsFromTool.length, 1)
    assert.equal(anchorsFromTool[0].id, anchor.id)

    const updateTool = host.tools.get('novel_update')
    const deleted = await updateTool.execute({ action: 'anchor.delete', anchorId: anchor.id }, exec)
    assert.equal(deleted.anchorId, anchor.id)
    assert.equal((await host.rpc('anchor/list', { path: dir })).value.anchors.length, 0)

    // RPC deletion also works and reports a not-found for a missing id.
    const second = await host.rpc('anchor/add', { path: dir, sceneId: 's-001', text: '又一段。' })
    assert.equal(second.ok, true)
    const rpcDeleted = await host.rpc('anchor/delete', { path: dir, id: second.value.anchor.id })
    assert.equal(rpcDeleted.ok, true)
    const missing = await host.rpc('anchor/delete', { path: dir, id: second.value.anchor.id })
    assert.equal(missing.ok, false)
    assert.equal(missing.error.code, 'novel/anchor-not-found')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('anchor/add never throws when the model route is unavailable', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-anchor-fail-'))
  try {
    const host = mountHost(dir) // no llm / agentDefaultModel injected
    await host.rpc('project/create', { path: dir })

    const added = await host.rpc('anchor/add', { path: dir, sceneId: 's-001', text: '保留这段原文。' })
    assert.equal(added.ok, true)
    assert.equal(added.value.anchor.status, 'failed')
    assert.match(added.value.anchor.error, /LLM service is unavailable/)
    assert.equal(added.value.anchor.summary, '')
    assert.deepEqual(added.value.anchor.characters, [])
    assert.equal(added.value.anchor.text, '保留这段原文。')
    assert.equal((await host.rpc('anchor/list', { path: dir })).value.anchors.length, 1)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
