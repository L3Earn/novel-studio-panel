import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { createProject, readProjectUsage, recordProjectUsage } from '../src/core.ts'
import {
  addChatUsage,
  addTokenUsage,
  cacheHitPercent,
  emptyProjectUsage,
  emptyTokenUsageTotals,
  formatExactCount,
  formatTokenCount,
  normalizeProjectUsage,
  usagePromptTokens,
  usageTotalTokens,
} from '../src/usage.ts'

test('usage helpers normalize, add and tolerate malformed data', () => {
  const empty = emptyProjectUsage()
  assert.deepEqual(empty.totals, emptyTokenUsageTotals())
  assert.deepEqual(empty.byFeature, {})

  const normalized = normalizeProjectUsage({
    totals: { calls: 2, inputTokens: 10, cacheReadTokens: -5, cacheWriteTokens: 'x', outputTokens: 3 },
    byFeature: {
      companion: { calls: 1, inputTokens: 4, cacheReadTokens: 6, outputTokens: 1 },
      bogus: { calls: 9 },
    },
    updatedAt: '2026-12-22T00:00:00.000Z',
  })
  assert.deepEqual(normalized.totals, { calls: 2, inputTokens: 10, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 3 })
  assert.deepEqual(normalized.byFeature.companion, { calls: 1, inputTokens: 4, cacheReadTokens: 6, cacheWriteTokens: 0, outputTokens: 1 })
  assert.equal((normalized.byFeature as Record<string, unknown>).bogus, undefined)
  assert.equal(normalized.updatedAt, '2026-12-22T00:00:00.000Z')
  assert.deepEqual(normalizeProjectUsage('not-an-object').totals, emptyTokenUsageTotals())

  const once = addTokenUsage(emptyTokenUsageTotals(), { inputTokens: 100, cacheReadTokens: 300, cacheWriteTokens: 5, outputTokens: 20 })
  assert.deepEqual(once, { calls: 1, inputTokens: 100, cacheReadTokens: 300, cacheWriteTokens: 5, outputTokens: 20 })
  const twice = addTokenUsage(once, { calls: 2, inputTokens: 1, outputTokens: 2 })
  assert.equal(twice.calls, 3)
  assert.equal(twice.inputTokens, 101)
  assert.equal(twice.cacheReadTokens, 300)
  assert.equal(twice.outputTokens, 22)

  const chat = addChatUsage(once, { uncachedInputTokens: 10, cacheReadTokens: 20, cacheWriteTokens: 3, outputTokens: 4 })
  assert.equal(chat.calls, 1)
  assert.equal(chat.inputTokens, 110)
  assert.equal(chat.cacheReadTokens, 320)
  assert.equal(chat.cacheWriteTokens, 8)
  assert.equal(chat.outputTokens, 24)
  assert.deepEqual(addChatUsage(once, null), once)
})

test('usage totals, cache hit rate and compact formatting', () => {
  const totals = { calls: 1, inputTokens: 100, cacheReadTokens: 300, cacheWriteTokens: 0, outputTokens: 20 }
  assert.equal(usagePromptTokens(totals), 400)
  assert.equal(usageTotalTokens(totals), 420)

  assert.equal(cacheHitPercent(0, 0), null)
  assert.equal(cacheHitPercent(0, 100), '0')
  assert.equal(cacheHitPercent(300, 400), '75')
  assert.equal(cacheHitPercent(400, 400), '100')
  assert.equal(cacheHitPercent(9999, 10000), '99.9')
  assert.equal(cacheHitPercent(1, 3), '33')

  assert.equal(formatTokenCount(0), '0')
  assert.equal(formatTokenCount(517), '517')
  assert.equal(formatTokenCount(1234), '1.2k')
  assert.equal(formatTokenCount(12345), '12.3k')
  assert.equal(formatTokenCount(123456), '123k')
  assert.equal(formatTokenCount(1500000), '1.5M')
  assert.equal(formatExactCount(1234567), '1,234,567')
  assert.equal(formatExactCount(0), '0')
})

test('project usage persists per feature and tolerates missing or corrupt files', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'novel-panel-usage-'))
  try {
    await createProject(dir, '用量测试')
    const initial = await readProjectUsage(dir)
    assert.deepEqual(initial.totals, emptyTokenUsageTotals())
    assert.deepEqual(initial.byFeature, {})

    const first = await recordProjectUsage(dir, 'companion', { inputTokens: 100, cacheReadTokens: 300, cacheWriteTokens: 5, outputTokens: 20 })
    assert.equal(first.totals.calls, 1)
    assert.equal(first.totals.inputTokens, 100)
    assert.equal(first.totals.cacheReadTokens, 300)
    assert.equal(first.totals.cacheWriteTokens, 5)
    assert.equal(first.totals.outputTokens, 20)
    assert.equal(first.byFeature.companion?.calls, 1)
    assert.equal(typeof first.updatedAt, 'string')

    const second = await recordProjectUsage(dir, 'selection', { inputTokens: 10, outputTokens: 2 })
    assert.equal(second.totals.calls, 2)
    assert.equal(second.totals.inputTokens, 110)
    assert.equal(second.totals.outputTokens, 22)
    assert.equal(second.byFeature.selection?.inputTokens, 10)
    assert.equal(second.byFeature.companion?.inputTokens, 100)

    const third = await recordProjectUsage(dir, 'companion', { inputTokens: 1, outputTokens: 1 })
    assert.equal(third.byFeature.companion?.calls, 2)
    assert.equal(third.byFeature.companion?.inputTokens, 101)

    const stored = JSON.parse(await readFile(path.join(dir, '.novel/ai-usage.json'), 'utf8'))
    assert.equal(stored.totals.calls, 3)
    assert.equal(stored.byFeature.companion.outputTokens, 21)

    await writeFile(path.join(dir, '.novel/ai-usage.json'), '{ broken', 'utf8')
    assert.deepEqual((await readProjectUsage(dir)).totals, emptyTokenUsageTotals())

    await writeFile(path.join(dir, '.novel/ai-usage.json'), JSON.stringify({ totals: { calls: 1, inputTokens: 5 } }), 'utf8')
    const partial = await readProjectUsage(dir)
    assert.equal(partial.totals.calls, 1)
    assert.equal(partial.totals.inputTokens, 5)
    assert.equal(partial.totals.cacheReadTokens, 0)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
})
