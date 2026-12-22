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
    inject(_deps: string[], callback: (scope: any) => void) {
      callback({ connection: ctx.connection, effect: ctx.effect })
    },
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

test('aiConfig RPC persists prompt/model settings and anchor parsing uses them', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-ai-config-'))
  try {
    const calls: any[] = []
    const llm = {
      resolveCallConfig: async (config: any) => ({ ...config }),
      stream: async function* (request: any) {
        calls.push(request)
        yield {
          type: 'text-delta',
          text: JSON.stringify({
            summary: '摘要',
            characters: ['甲'],
            location: '屋',
            storyTime: '夜',
            plotFunction: 'setup',
            emotion: '静',
            tags: ['t'],
          }),
        }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }
    const agentDefaultModel = { currentSelection: () => ({ provider: 'default-provider', model: 'default-model' }) }
    const host = mountHost(dir, { llm, agentDefaultModel })
    assert.equal((await host.rpc('project/create', { path: dir, title: 'AI 配置宿主' })).ok, true)

    const initial = await host.rpc('aiConfig/read', { path: dir })
    assert.equal(initial.ok, true)
    assert.equal(initial.value.config.anchor.maxTokens, 800)
    assert.equal(initial.value.defaults.anchor.maxTokens, 800)
    assert.equal(initial.value.config.chat.includeProjectContext, true)

    const saved = await host.rpc('aiConfig/update', {
      path: dir,
      config: {
        anchor: {
          systemPrompt: 'CUSTOM SYSTEM',
          userPromptTemplate: 'TEMPLATE {{passage}} END',
          maxTokens: 1234,
          passageLimit: 200,
          provider: 'custom-provider',
          model: 'custom-model',
        },
      },
    })
    assert.equal(saved.ok, true)
    assert.equal(saved.value.config.anchor.systemPrompt, 'CUSTOM SYSTEM')
    assert.equal(saved.value.config.chat.systemPrompt, initial.value.defaults.chat.systemPrompt)

    const passage = 'a'.repeat(250)
    const added = await host.rpc('anchor/add', { path: dir, sceneId: 's-001', text: passage })
    assert.equal(added.ok, true)
    assert.equal(added.value.anchor.status, 'ready')
    assert.equal(added.value.anchor.text, passage)
    const call = calls.at(-1)
    assert.equal(call.system, 'CUSTOM SYSTEM')
    assert.equal(call.provider, 'custom-provider')
    assert.equal(call.model, 'custom-model')
    assert.equal(call.maxTokens, 1234)
    assert.equal(call.messages[0].content[0].text, 'TEMPLATE ' + 'a'.repeat(200) + ' END')
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('aiConfig/complete expands rough instructions with field-specific safeguards', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-ai-complete-'))
  try {
    const calls: any[] = []
    let reply = '```\n你是编剧类写作助手。\n```'
    const llm = {
      resolveCallConfig: async (config: any) => ({ ...config }),
      stream: async function* (request: any) {
        calls.push(request)
        yield { type: 'text-delta', text: reply }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }
    const agentDefaultModel = { currentSelection: () => ({ provider: 'complete-provider', model: 'complete-model' }) }
    const host = mountHost(dir, { llm, agentDefaultModel })
    assert.equal((await host.rpc('project/create', { path: dir, title: 'AI 补全宿主' })).ok, true)

    const chat = await host.rpc('aiConfig/complete', {
      path: dir,
      field: 'chat.systemPrompt',
      instruction: '你是编剧类助手',
    })
    assert.equal(chat.ok, true)
    assert.equal(chat.value.field, 'chat.systemPrompt')
    assert.equal(chat.value.text, '你是编剧类写作助手。')
    const call = calls.at(-1)
    assert.equal(call.provider, 'complete-provider')
    assert.equal(call.model, 'complete-model')
    assert.equal(call.maxTokens, 1500)
    assert.equal(call.purpose, 'novel-ai-config')
    assert.match(call.system, /prompt engineer/i)
    assert.match(call.system, /system prompt \(persona\)/)
    assert.equal(call.messages[0].content[0].text, "Author's rough instruction:\n\n你是编剧类助手")

    reply = '请提取以下段落的故事坐标并输出 JSON：'
    const template = await host.rpc('aiConfig/complete', {
      path: dir,
      field: 'anchor.userPromptTemplate',
      instruction: '提取坐标',
    })
    assert.equal(template.ok, true)
    assert.ok(template.value.text.endsWith('{{passage}}'))

    reply = '你是一个细心的文学分析助手。'
    const anchorSystem = await host.rpc('aiConfig/complete', {
      path: dir,
      field: 'anchor.systemPrompt',
      instruction: '仔细分析',
    })
    assert.equal(anchorSystem.ok, true)
    assert.match(anchorSystem.value.text, /JSON/)
    assert.match(anchorSystem.value.text, /summary/)

    reply = '改写为冷峻克制的风格，只输出改写后的文本。'
    const selectionPrompt = await host.rpc('aiConfig/complete', {
      path: dir,
      field: 'selectionAction.prompt',
      instruction: '文风修改：冷峻克制',
    })
    assert.equal(selectionPrompt.ok, true)
    assert.equal(selectionPrompt.value.text, '改写为冷峻克制的风格，只输出改写后的文本。')
    assert.match(calls.at(-1).system, /selected text/)
    assert.match(calls.at(-1).system, /transformed text/)

    reply = '对这段文字给出简短评论，指出亮点与问题，不要改写原文。'
    const companionPrompt = await host.rpc('aiConfig/complete', {
      path: dir,
      field: 'companionAction.prompt',
      instruction: '评论：语气犀利一点',
    })
    assert.equal(companionPrompt.ok, true)
    assert.equal(companionPrompt.value.text, reply)
    assert.match(calls.at(-1).system, /live commentary/)

    const badField = await host.rpc('aiConfig/complete', { path: dir, field: 'chat.unknown', instruction: 'x' })
    assert.equal(badField.ok, false)
    assert.equal(badField.error.code, 'novel/invalid-input')
    const empty = await host.rpc('aiConfig/complete', { path: dir, field: 'chat.systemPrompt', instruction: '   ' })
    assert.equal(empty.ok, false)
    assert.equal(empty.error.code, 'novel/invalid-input')

    const noModelHost = mountHost(dir)
    const noModel = await noModelHost.rpc('aiConfig/complete', {
      path: dir,
      field: 'chat.systemPrompt',
      instruction: 'x',
    })
    assert.equal(noModel.ok, false)
    assert.match(noModel.error.message, /LLM service is unavailable/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('selection/run applies configured action prompts and validates the action', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-selection-'))
  try {
    const calls: any[] = []
    let reply = '润色后的句子。'
    const llm = {
      resolveCallConfig: async (config: any) => ({ ...config }),
      stream: async function* (request: any) {
        calls.push(request)
        yield { type: 'text-delta', text: reply }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }
    const agentDefaultModel = { currentSelection: () => ({ provider: 'p', model: 'm' }) }
    const host = mountHost(dir, { llm, agentDefaultModel })
    assert.equal((await host.rpc('project/create', { path: dir, title: '选中动作' })).ok, true)

    const defaults = await host.rpc('aiConfig/read', { path: dir })
    const polish = defaults.value.config.selection.actions.find((action: any) => action.id === 'polish')
    assert.ok(polish)

    const run = await host.rpc('selection/run', {
      path: dir,
      actionId: 'polish',
      text: '原句。',
      before: '前文',
      after: '后文',
    })
    assert.equal(run.ok, true)
    assert.equal(run.value.actionId, 'polish')
    assert.equal(run.value.text, '润色后的句子。')
    const call = calls.at(-1)
    assert.equal(call.system, polish.prompt)
    assert.equal(call.provider, 'p')
    assert.equal(call.model, 'm')
    assert.equal(call.maxTokens, 2000)
    assert.equal(call.purpose, 'novel-selection-action')
    const content = call.messages[0].content[0].text
    assert.match(content, /前文/)
    assert.match(content, /原句。/)
    assert.match(content, /后文/)

    await host.rpc('aiConfig/update', {
      path: dir,
      config: {
        selection: {
          actions: [
            { id: 'expand', label: '扩写', prompt: '把段落扩写。', mode: 'append', enabled: true },
            { id: 'off', label: '停用', prompt: 'x', mode: 'replace', enabled: false },
          ],
        },
      },
    })
    reply = '```\n扩写结果\n```'
    const expand = await host.rpc('selection/run', { path: dir, actionId: 'expand', text: '段落', before: '', after: '' })
    assert.equal(expand.ok, true)
    assert.equal(expand.value.text, '扩写结果')
    assert.equal(calls.at(-1).system, '把段落扩写。')

    const disabled = await host.rpc('selection/run', { path: dir, actionId: 'off', text: '段落' })
    assert.equal(disabled.ok, false)
    assert.equal(disabled.error.code, 'novel/invalid-input')
    const unknown = await host.rpc('selection/run', { path: dir, actionId: 'nope', text: '段落' })
    assert.equal(unknown.ok, false)
    const empty = await host.rpc('selection/run', { path: dir, actionId: 'expand', text: '   ' })
    assert.equal(empty.ok, false)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('companion/run creates saved comments and list/delete manage them', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-companion-'))
  try {
    const calls: any[] = []
    let reply = '亮点：氛围到位。建议：补一个感官细节。'
    const llm = {
      resolveCallConfig: async (config: any) => ({ ...config }),
      stream: async function* (request: any) {
        calls.push(request)
        yield { type: 'text-delta', text: reply }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }
    const agentDefaultModel = { currentSelection: () => ({ provider: 'p', model: 'm' }) }
    const host = mountHost(dir, { llm, agentDefaultModel })
    assert.equal((await host.rpc('project/create', { path: dir, title: '伴写' })).ok, true)

    const config = await host.rpc('aiConfig/read', { path: dir })
    const commentAction = config.value.config.companion.actions.find((action: any) => action.id === 'comment')
    assert.ok(commentAction)

    const run = await host.rpc('companion/run', {
      path: dir,
      sceneId: 's-001',
      actionId: 'comment',
      paragraph: '他推开门，雨声涌了进来。',
      before: '前文',
      after: '后文',
    })
    assert.equal(run.ok, true)
    const comment = run.value.comment
    assert.equal(comment.id, 'c-001')
    assert.equal(comment.sceneId, 's-001')
    assert.equal(comment.actionId, 'comment')
    assert.equal(comment.actionLabel, '评论')
    assert.equal(comment.paragraph, '他推开门，雨声涌了进来。')
    assert.equal(comment.text, reply)
    const call = calls.at(-1)
    assert.ok(call.system.startsWith(commentAction.prompt))
    assert.match(call.system, /brief and light/i)
    assert.equal(call.provider, 'p')
    assert.equal(call.model, 'm')
    assert.equal(call.maxTokens, 600)
    assert.equal(call.purpose, 'novel-companion')
    const content = call.messages[0].content[0].text
    assert.match(content, /前文/)
    assert.match(content, /Paragraph to review/)
    assert.match(content, /后文/)
    assert.doesNotMatch(content, /Work context/)

    reply = '```\n整理结果\n```'
    const organize = await host.rpc('companion/run', {
      path: dir,
      sceneId: 's-001',
      actionId: 'organize',
      paragraph: '第二段。',
    })
    assert.equal(organize.ok, true)
    assert.equal(organize.value.comment.text, '整理结果')
    assert.equal(organize.value.comment.id, 'c-002')

    const listed = await host.rpc('companion/list', { path: dir })
    assert.equal(listed.ok, true)
    assert.equal(listed.value.comments.length, 2)
    const deleted = await host.rpc('companion/delete', { path: dir, id: 'c-001' })
    assert.equal(deleted.ok, true)
    assert.equal((await host.rpc('companion/list', { path: dir })).value.comments.length, 1)
    const missing = await host.rpc('companion/delete', { path: dir, id: 'c-001' })
    assert.equal(missing.ok, false)
    assert.equal(missing.error.code, 'novel/comment-not-found')

    const unknown = await host.rpc('companion/run', { path: dir, sceneId: 's-001', actionId: 'nope', paragraph: '文本' })
    assert.equal(unknown.ok, false)
    const empty = await host.rpc('companion/run', { path: dir, sceneId: 's-001', actionId: 'comment', paragraph: '   ' })
    assert.equal(empty.ok, false)
    await host.rpc('aiConfig/update', { path: dir, config: { companion: { enabled: false } } })
    const disabledMode = await host.rpc('companion/run', { path: dir, sceneId: 's-001', actionId: 'comment', paragraph: '文本' })
    assert.equal(disabledMode.ok, false)
    assert.match(disabledMode.error.message, /disabled/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('companion/run deep mode includes whole-work context and a deeper prompt', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-companion-deep-'))
  try {
    const calls: any[] = []
    const llm = {
      resolveCallConfig: async (config: any) => ({ ...config }),
      stream: async function* (request: any) {
        calls.push(request)
        yield { type: 'text-delta', text: '深度：这一段的伏笔与第二章呼应。' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }
    const agentDefaultModel = { currentSelection: () => ({ provider: 'p', model: 'm' }) }
    const host = mountHost(dir, { llm, agentDefaultModel })
    assert.equal((await host.rpc('project/create', { path: dir, title: '深度伴写' })).ok, true)

    const defaults = await host.rpc('aiConfig/read', { path: dir })
    assert.equal(defaults.value.config.companion.mode, 'brief')
    const commentAction = defaults.value.config.companion.actions.find((action: any) => action.id === 'comment')
    const updated = await host.rpc('aiConfig/update', { path: dir, config: { companion: { mode: 'deep' } } })
    assert.equal(updated.ok, true)
    assert.equal(updated.value.config.companion.mode, 'deep')

    const run = await host.rpc('companion/run', {
      path: dir,
      sceneId: 's-001',
      actionId: 'comment',
      paragraph: '他推开门，雨声涌了进来。',
      before: '前文',
      after: '后文',
    })
    assert.equal(run.ok, true)
    assert.equal(run.value.comment.text, '深度：这一段的伏笔与第二章呼应。')
    const call = calls.at(-1)
    assert.ok(call.system.startsWith(commentAction.prompt))
    assert.match(call.system, /Go deeper/i)
    assert.equal(call.maxTokens, 1600)
    const content = call.messages[0].content[0].text
    assert.match(content, /Work context/)
    assert.match(content, /Work: 深度伴写/)
    assert.match(content, /Total scenes: 1/)
    assert.match(content, /Current scene:/)
    assert.match(content, /Paragraph to review/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('usage/read accumulates model call usage per feature and records failed calls', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-host-usage-'))
  try {
    let fail = false
    const llm = {
      resolveCallConfig: async (config: any) => ({ ...config }),
      stream: async function* (request: any) {
        yield { type: 'usage', usage: { inputTokens: 100, outputTokens: 20, cacheReadTokens: 300, cacheWriteTokens: 5 } }
        if (fail) {
          yield { type: 'finish', reason: { kind: 'error', failure: { message: 'boom' } } }
          return
        }
        if (request.purpose === 'novel-anchor') {
          yield { type: 'text-delta', text: JSON.stringify({ summary: '摘要', characters: ['甲'], location: '屋', storyTime: '夜', plotFunction: 'setup', emotion: '静', tags: ['t'] }) }
        } else {
          yield { type: 'text-delta', text: '结果' }
        }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }
    const agentDefaultModel = { currentSelection: () => ({ provider: 'p', model: 'm' }) }
    const host = mountHost(dir, { llm, agentDefaultModel })
    assert.equal((await host.rpc('project/create', { path: dir, title: '用量宿主' })).ok, true)

    const empty = await host.rpc('usage/read', { path: dir })
    assert.equal(empty.ok, true)
    assert.equal(empty.value.usage.totals.calls, 0)
    assert.equal(empty.value.usage.totals.inputTokens, 0)

    assert.equal((await host.rpc('aiConfig/complete', { path: dir, field: 'chat.systemPrompt', instruction: '编剧' })).ok, true)
    assert.equal((await host.rpc('selection/run', { path: dir, actionId: 'polish', text: '文本', before: '', after: '' })).ok, true)
    assert.equal((await host.rpc('companion/run', { path: dir, sceneId: 's-001', actionId: 'comment', paragraph: '这是一段足够长的测试段落。' })).ok, true)
    assert.equal((await host.rpc('anchor/add', { path: dir, sceneId: 's-001', text: '她推开门。' })).ok, true)

    const recorded = await host.rpc('usage/read', { path: dir })
    assert.equal(recorded.ok, true)
    const usage = recorded.value.usage
    assert.equal(usage.totals.calls, 4)
    assert.equal(usage.totals.inputTokens, 400)
    assert.equal(usage.totals.cacheReadTokens, 1200)
    assert.equal(usage.totals.cacheWriteTokens, 20)
    assert.equal(usage.totals.outputTokens, 80)
    for (const feature of ['completion', 'selection', 'companion', 'anchor']) {
      assert.equal(usage.byFeature[feature].calls, 1, feature)
      assert.equal(usage.byFeature[feature].inputTokens, 100, feature)
    }
    assert.equal(typeof usage.updatedAt, 'string')

    // A provider that reports usage and then fails still counts what it billed.
    fail = true
    const failed = await host.rpc('selection/run', { path: dir, actionId: 'polish', text: '文本', before: '', after: '' })
    assert.equal(failed.ok, false)
    const afterFailure = await host.rpc('usage/read', { path: dir })
    assert.equal(afterFailure.value.usage.totals.calls, 5)
    assert.equal(afterFailure.value.usage.byFeature.selection.calls, 2)

    // A corrupt usage file reads as zeros instead of failing the endpoint.
    const { writeFile } = await import('node:fs/promises')
    await writeFile(path.join(dir, '.novel/ai-usage.json'), '{ broken', 'utf8')
    const recovered = await host.rpc('usage/read', { path: dir })
    assert.equal(recovered.ok, true)
    assert.equal(recovered.value.usage.totals.calls, 0)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
