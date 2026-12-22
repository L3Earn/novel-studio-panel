/**
 * Project AI token usage shared by the Host, the browser client and tests.
 * Pure data only: no Node imports, safe to bundle into the client. The Host
 * persists workbench usage to `.novel/ai-usage.json`; the client adds the
 * token-usage projections of the project's chat sessions on top.
 */

export const USAGE_FILE = '.novel/ai-usage.json'

/** Direct model calls the workbench makes outside a DSH chat session. */
export const USAGE_FEATURES = ['companion', 'selection', 'completion', 'anchor'] as const
export type UsageFeature = typeof USAGE_FEATURES[number]

/** Disjoint token buckets plus the number of model calls that reported usage. */
export interface TokenUsageTotals {
  calls: number
  /** Uncached prompt tokens. */
  inputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
  outputTokens: number
}

/** Workbench token usage persisted for one project. */
export interface ProjectUsage {
  totals: TokenUsageTotals
  byFeature: Partial<Record<UsageFeature, TokenUsageTotals>>
  updatedAt?: string
}

/** Shape of DSH's session tokenUsage projection. */
export interface ChatTokenUsage {
  uncachedInputTokens?: number
  cacheReadTokens?: number
  cacheWriteTokens?: number
  outputTokens?: number
}

export function emptyTokenUsageTotals(): TokenUsageTotals {
  return { calls: 0, inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0 }
}

export function emptyProjectUsage(): ProjectUsage {
  return { totals: emptyTokenUsageTotals(), byFeature: {} }
}

function nonNegative(value: unknown): number {
  const number = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(number) && number > 0 ? Math.floor(number) : 0
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {}
}

export function normalizeTokenUsageTotals(raw: unknown): TokenUsageTotals {
  const record = asRecord(raw)
  return {
    calls: nonNegative(record.calls),
    inputTokens: nonNegative(record.inputTokens),
    cacheReadTokens: nonNegative(record.cacheReadTokens),
    cacheWriteTokens: nonNegative(record.cacheWriteTokens),
    outputTokens: nonNegative(record.outputTokens),
  }
}

/** Tolerantly read a stored usage file; missing or malformed values become zeros. */
export function normalizeProjectUsage(raw: unknown): ProjectUsage {
  const record = asRecord(raw)
  const rawByFeature = asRecord(record.byFeature)
  const byFeature: Partial<Record<UsageFeature, TokenUsageTotals>> = {}
  for (const feature of USAGE_FEATURES) {
    if (rawByFeature[feature] !== undefined) byFeature[feature] = normalizeTokenUsageTotals(rawByFeature[feature])
  }
  return {
    totals: normalizeTokenUsageTotals(record.totals),
    byFeature,
    ...(typeof record.updatedAt === 'string' && record.updatedAt !== '' ? { updatedAt: record.updatedAt } : {}),
  }
}

/** Add one model call's usage to running totals. */
export function addTokenUsage(
  totals: TokenUsageTotals,
  usage: Partial<TokenUsageTotals>,
): TokenUsageTotals {
  return {
    calls: totals.calls + (usage.calls === undefined ? 1 : nonNegative(usage.calls)),
    inputTokens: totals.inputTokens + nonNegative(usage.inputTokens),
    cacheReadTokens: totals.cacheReadTokens + nonNegative(usage.cacheReadTokens),
    cacheWriteTokens: totals.cacheWriteTokens + nonNegative(usage.cacheWriteTokens),
    outputTokens: totals.outputTokens + nonNegative(usage.outputTokens),
  }
}

/** Add one DSH session tokenUsage projection to running totals (no call count). */
export function addChatUsage(totals: TokenUsageTotals, usage: ChatTokenUsage | null | undefined): TokenUsageTotals {
  if (!usage) return totals
  return {
    calls: totals.calls,
    inputTokens: totals.inputTokens + nonNegative(usage.uncachedInputTokens),
    cacheReadTokens: totals.cacheReadTokens + nonNegative(usage.cacheReadTokens),
    cacheWriteTokens: totals.cacheWriteTokens + nonNegative(usage.cacheWriteTokens),
    outputTokens: totals.outputTokens + nonNegative(usage.outputTokens),
  }
}

export function usagePromptTokens(totals: TokenUsageTotals): number {
  return totals.inputTokens + totals.cacheReadTokens + totals.cacheWriteTokens
}

export function usageTotalTokens(totals: TokenUsageTotals): number {
  return usagePromptTokens(totals) + totals.outputTokens
}

/**
 * Cache-hit percentage text without the % sign, or null when no prompt tokens
 * were billed. A partial hit is never rounded up to 100.
 */
export function cacheHitPercent(cacheReadTokens: number, promptTokens: number): string | null {
  if (!(promptTokens > 0)) return null
  const ratio = Math.min(1, Math.max(0, cacheReadTokens / promptTokens))
  if (ratio >= 1) return '100'
  const rounded = Math.round(ratio * 100)
  if (rounded < 100) return String(rounded)
  const tenths = Math.floor(ratio * 1000) / 10
  return tenths < 100 ? tenths.toFixed(1) : '99.9'
}

/** Compact token count: 517 / 12.3k / 517k / 1.2M. */
export function formatTokenCount(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '0'
  if (value < 1000) return String(Math.round(value))
  const scaled = (candidate: number): string => {
    const rounded = candidate >= 100 ? Math.round(candidate) : Math.round(candidate * 10) / 10
    return String(rounded)
  }
  if (value < 1_000_000) return `${scaled(value / 1000)}k`
  return `${scaled(value / 1_000_000)}M`
}

/** Group an integer with commas for the usage tooltip. */
export function formatExactCount(value: number): string {
  const safe = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  return String(safe).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
