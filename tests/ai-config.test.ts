import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createProject, readAiConfig, writeAiConfig } from '../src/core.ts'
import { aiConfigSync, projectContextSync } from '../src/shared-context.ts'
import {
  AI_CONFIG_FILE,
  AI_CONFIG_LIMITS,
  COMPANION_ACTION_LIMIT,
  DEFAULT_COMPANION_ACTIONS,
  DEFAULT_COMPANION_ACTION_PROMPT,
  DEFAULT_AI_CONFIG,
  DEFAULT_SELECTION_ACTIONS,
  SELECTION_ACTION_LIMIT,
  normalizeAiConfig,
  renderAnchorUserPrompt,
} from '../src/ai-config.ts'

test('normalizeAiConfig falls back to defaults and clamps numbers', () => {
  const config = normalizeAiConfig(undefined)
  assert.deepEqual(config, DEFAULT_AI_CONFIG)
  const merged = normalizeAiConfig({
    chat: { systemPrompt: '  custom chat  ', extraInstructions: 'extra', includeProjectContext: false, contextMaxLines: 9999 },
    anchor: { systemPrompt: '', userPromptTemplate: 'T: {{passage}}', maxTokens: 1, passageLimit: 999999, provider: ' p ', model: ' m ' },
  })
  assert.equal(merged.chat.systemPrompt, '  custom chat  ')
  assert.equal(merged.chat.extraInstructions, 'extra')
  assert.equal(merged.chat.includeProjectContext, false)
  assert.equal(merged.chat.contextMaxLines, AI_CONFIG_LIMITS.contextMaxLines.max)
  assert.equal(merged.anchor.systemPrompt, DEFAULT_AI_CONFIG.anchor.systemPrompt)
  assert.equal(merged.anchor.userPromptTemplate, 'T: {{passage}}')
  assert.equal(merged.anchor.maxTokens, AI_CONFIG_LIMITS.maxTokens.min)
  assert.equal(merged.anchor.passageLimit, AI_CONFIG_LIMITS.passageLimit.max)
  assert.equal(merged.anchor.provider, 'p')
  assert.equal(merged.anchor.model, 'm')
})

test('normalizeAiConfig merges partial updates over the current config', () => {
  const current = normalizeAiConfig({ chat: { systemPrompt: 'current', extraInstructions: 'keep' }, anchor: { maxTokens: 512 } })
  const next = normalizeAiConfig({ chat: { extraInstructions: 'changed' } }, current)
  assert.equal(next.chat.systemPrompt, 'current')
  assert.equal(next.chat.extraInstructions, 'changed')
  assert.equal(next.anchor.maxTokens, 512)
})

test('renderAnchorUserPrompt fills or appends the passage', () => {
  assert.equal(renderAnchorUserPrompt('A {{passage}} B', 'P'), 'A P B')
  assert.equal(renderAnchorUserPrompt('Extract:', 'P'), 'Extract:\n\nP')
})

test('project AI config persists to .novel/ai-config.json', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-ai-config-'))
  try {
    await createProject(dir, 'AI 配置')
    assert.deepEqual(await readAiConfig(dir), DEFAULT_AI_CONFIG)
    const saved = await writeAiConfig(dir, {
      chat: { systemPrompt: '自定义助手', includeProjectContext: false },
      anchor: { systemPrompt: '自定义锚点', maxTokens: 1200, provider: 'prov', model: 'mod' },
    })
    assert.equal(saved.chat.systemPrompt, '自定义助手')
    assert.equal(saved.chat.includeProjectContext, false)
    assert.equal(saved.anchor.systemPrompt, '自定义锚点')
    assert.equal(saved.anchor.maxTokens, 1200)
    const raw = JSON.parse(await readFile(path.join(dir, AI_CONFIG_FILE), 'utf8'))
    assert.equal(raw.anchor.model, 'mod')
    const partial = await writeAiConfig(dir, { anchor: { model: '' } })
    assert.equal(partial.chat.systemPrompt, '自定义助手')
    assert.equal(partial.anchor.model, '')
    await writeFile(path.join(dir, AI_CONFIG_FILE), '{not json', 'utf8')
    assert.deepEqual(await readAiConfig(dir), DEFAULT_AI_CONFIG)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('preset reads project AI config synchronously and bounds project context', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-ai-sync-'))
  try {
    await createProject(dir, '同步测试')
    assert.deepEqual(aiConfigSync(dir), DEFAULT_AI_CONFIG)
    await writeAiConfig(dir, {
      chat: { systemPrompt: '同步助手', includeProjectContext: false, contextMaxLines: 4 },
      anchor: { systemPrompt: '同步锚点' },
    })
    const config = aiConfigSync(dir)
    assert.equal(config.chat.systemPrompt, '同步助手')
    assert.equal(config.chat.includeProjectContext, false)
    assert.equal(config.chat.contextMaxLines, AI_CONFIG_LIMITS.contextMaxLines.min)
    assert.equal(config.anchor.systemPrompt, '同步锚点')
    const context = projectContextSync(dir, 4)
    assert.equal(context.split('\n').length, 4)
    assert.deepEqual(aiConfigSync(undefined), DEFAULT_AI_CONFIG)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})

test('selection menu config defaults, custom actions and normalization', () => {
  const defaults = normalizeAiConfig(undefined)
  assert.equal(defaults.selection.showQuote, true)
  assert.equal(defaults.selection.showAnchor, true)
  assert.deepEqual(defaults.selection.actions, DEFAULT_SELECTION_ACTIONS)

  const custom = normalizeAiConfig({
    selection: {
      showQuote: false,
      showAnchor: false,
      actions: [
        { id: 'rewrite', label: '扩写', prompt: '把选中的段落扩写得更详细。', mode: 'append', enabled: false },
        { id: 'polish', label: '', prompt: '', mode: 'unknown' },
      ],
    },
  })
  assert.equal(custom.selection.showQuote, false)
  assert.equal(custom.selection.showAnchor, false)
  assert.equal(custom.selection.actions.length, 2)
  assert.equal(custom.selection.actions[0]!.id, 'rewrite')
  assert.equal(custom.selection.actions[0]!.label, '扩写')
  assert.equal(custom.selection.actions[0]!.mode, 'append')
  assert.equal(custom.selection.actions[0]!.enabled, false)
  // Missing label/prompt fall back to the matching default action.
  assert.equal(custom.selection.actions[1]!.label, '润色')
  assert.equal(custom.selection.actions[1]!.prompt, DEFAULT_SELECTION_ACTIONS[1]!.prompt)
  assert.equal(custom.selection.actions[1]!.mode, 'replace')
  assert.equal(custom.selection.actions[1]!.enabled, true)

  // An explicit empty list stays empty instead of restoring defaults.
  const empty = normalizeAiConfig({ selection: { actions: [] } })
  assert.deepEqual(empty.selection.actions, [])

  // Blank/duplicate ids are made unique; the list is capped.
  const many = Array.from({ length: SELECTION_ACTION_LIMIT + 3 }, (_, index) => ({
    id: index % 2 === 0 ? '' : 'same',
    label: `A${index}`,
    prompt: 'p',
  }))
  const capped = normalizeAiConfig({ selection: { actions: many } })
  assert.equal(capped.selection.actions.length, SELECTION_ACTION_LIMIT)
  assert.equal(new Set(capped.selection.actions.map(action => action.id)).size, SELECTION_ACTION_LIMIT)
})

test('companion config defaults, clamping and action normalization', () => {
  const defaults = normalizeAiConfig(undefined)
  assert.equal(defaults.companion.enabled, true)
  assert.equal(defaults.companion.mode, 'brief')
  assert.equal(defaults.companion.version, 2)
  assert.equal(defaults.companion.minChars, 30)
  assert.equal(defaults.companion.minLines, 3)
  assert.equal(defaults.companion.debounceMs, 1200)
  assert.deepEqual(defaults.companion.actions, DEFAULT_COMPANION_ACTIONS)
  assert.deepEqual(defaults.companion.actions.map(action => action.label), ['评论', '整理', '吐槽', '捧哏', '古灵精怪的逗哏'])

  const custom = normalizeAiConfig({
    companion: {
      enabled: false,
      minChars: 5,
      minLines: 999,
      debounceMs: 50,
      actions: [
        { id: 'comment', label: '锐评', prompt: '点评一下。', enabled: false },
        { id: 'custom', label: '灵感', prompt: '' },
      ],
    },
  })
  assert.equal(custom.companion.enabled, false)
  assert.equal(custom.companion.minChars, AI_CONFIG_LIMITS.companionMinChars.min)
  assert.equal(custom.companion.minLines, AI_CONFIG_LIMITS.companionMinLines.max)
  assert.equal(custom.companion.debounceMs, AI_CONFIG_LIMITS.companionDebounceMs.min)
  assert.equal(custom.companion.actions[0]!.label, '锐评')
  assert.equal(custom.companion.actions[0]!.enabled, false)
  assert.equal(custom.companion.actions[1]!.prompt, DEFAULT_COMPANION_ACTION_PROMPT)
  // Version 1 configs without the new role actions get them appended once.
  assert.deepEqual(custom.companion.actions.slice(2).map(action => action.id), ['roast', 'foil', 'jester'])

  const empty = normalizeAiConfig({ companion: { version: 2, actions: [] } })
  assert.deepEqual(empty.companion.actions, [])
  const capped = normalizeAiConfig({
    companion: { version: 2, actions: Array.from({ length: COMPANION_ACTION_LIMIT + 2 }, (_, index) => ({ label: `A${index}`, prompt: 'p' })) },
  })
  assert.equal(capped.companion.actions.length, COMPANION_ACTION_LIMIT)

  const deep = normalizeAiConfig({ companion: { mode: 'deep' } })
  assert.equal(deep.companion.mode, 'deep')
  const fallbackMode = normalizeAiConfig({ companion: { mode: 'unknown' } })
  assert.equal(fallbackMode.companion.mode, 'brief')
})
