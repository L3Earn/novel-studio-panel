import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { apply } from '../src/preset.ts'
import { createProject, writeAiConfig } from '../src/core.ts'

function mountPreset(cwd: string) {
  let restricted: any = null
  const sections: any[] = []
  const contexts: any[] = []
  let suppressed = false
  const ctx: any = {
    tools: { restrict(options: any) { restricted = options } },
    get(name: string) {
      if (name === 'workingDirectory') return { get: (_session: string) => cwd }
      return undefined
    },
    systemPrompt: {
      getSectionOrder(name: string) { return name === 'DEPLOYMENT_PERSONA_PREFIX' ? 0 : 999 },
      getContextOrder(name: string) { return name === 'WORKING_DIRECTORY' ? 100 : 999 },
      suppressRuntimeContext() { suppressed = true },
      section(definition: any) { sections.push(definition); return () => {} },
      context(definition: any) { contexts.push(definition); return () => {} },
    },
  }
  apply(ctx)
  const assemble = { agent: { session: 's1' } }
  const persona = sections.find(section => section.name === 'deployment:persona-prefix')
  const projectContext = contexts.find(context => context.name === 'novel-studio:project')
  return {
    restricted,
    suppressed,
    required: projectContext.required,
    personaText: () => typeof persona.text === 'function' ? persona.text(assemble) : persona.text,
    contextText: () => typeof projectContext.text === 'function' ? projectContext.text(assemble) : projectContext.text,
  }
}

test('preset injects configurable persona and project context', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-preset-'))
  try {
    await createProject(dir, '预设测试')
    const before = mountPreset(dir)
    assert.deepEqual(before.restricted, { allow: ['novel_read', 'novel_update'] })
    assert.equal(before.suppressed, true)
    assert.equal(before.required, true)
    assert.match(before.personaText(), /writing assistant inside Novel Studio/)
    assert.match(before.contextText(), /Novel project: 预设测试/)

    await writeAiConfig(dir, {
      chat: { systemPrompt: '自定义系统提示 {{literal}}', extraInstructions: '附加规则', includeProjectContext: false, contextMaxLines: 20 },
    })
    const after = mountPreset(dir)
    assert.equal(after.personaText(), '自定义系统提示 {{literal}}\n\n附加规则')
    assert.equal(after.contextText(), '')

    await writeAiConfig(dir, { chat: { includeProjectContext: true, contextMaxLines: 20 } })
    const withContext = mountPreset(dir)
    assert.ok(withContext.contextText().split('\n').length <= 20)
    assert.match(withContext.contextText(), /Novel project: 预设测试/)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
