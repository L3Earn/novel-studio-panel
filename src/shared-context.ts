/**
 * Context shared by the Novel Studio Host plugin and its agent-scope preset.
 *
 * The preset's system-prompt context must be synchronous, so it reads the
 * project files directly (small Markdown/YAML files) instead of crossing a
 * service boundary. This module is bundled into both entries independently.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import yaml from 'js-yaml'
import { AI_CONFIG_FILE, normalizeAiConfig } from './ai-config.ts'
import type { AiConfig } from './ai-config.ts'

const NOVEL_FILE = 'novel.yml'
const OUTLINE_FILE = 'outline.yml'

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? value as Record<string, unknown> : {}
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

/**
 * Build a compact, bounded description of the novel project for the agent's
 * system prompt. Returns '' when the directory is not a novel project.
 */
export function projectContextSync(cwd: string | undefined, maxLines = 120): string {
  if (cwd === undefined || cwd === '') return ''
  try {
    const meta = asRecord(yaml.load(readFileSync(path.join(cwd, NOVEL_FILE), 'utf8')))
    const outline = asRecord(yaml.load(readFileSync(path.join(cwd, OUTLINE_FILE), 'utf8')))
    const volumes = Array.isArray(outline.volumes) ? outline.volumes : []
    const lines: string[] = []
    lines.push(`Novel project: ${text(meta.title) || path.basename(cwd)}`)
    if (text(meta.author)) lines.push(`Author: ${text(meta.author)}`)
    lines.push('Structure (volumes > chapters > scenes):')
    let sceneCount = 0
    for (const rawVolume of volumes) {
      const volume = asRecord(rawVolume)
      const chapters = Array.isArray(volume.chapters) ? volume.chapters : []
      lines.push(`- ${text(volume.title) || 'Untitled volume'}`)
      for (const rawChapter of chapters) {
        const chapter = asRecord(rawChapter)
        const scenes = Array.isArray(chapter.scenes) ? chapter.scenes : []
        const summary = text(chapter.summary)
        lines.push(`  - ${text(chapter.title) || 'Untitled chapter'}${summary ? ` — ${summary}` : ''}`)
        for (const rawScene of scenes) {
          const scene = asRecord(rawScene)
          sceneCount += 1
          const status = text(scene.status)
          const pov = text(scene.pov)
          const sceneSummary = text(scene.summary)
          const detail = [status, pov, sceneSummary].filter(Boolean).join('; ')
          lines.push(`    - ${text(scene.title) || 'Untitled scene'}${detail ? ` (${detail})` : ''}`)
        }
      }
    }
    lines.push(`Total scenes: ${sceneCount}`)
    lines.push('Use novel_read to inspect a scene or the full outline, and novel_update to change the manuscript.')
    // Keep the context bounded for long novels.
    return lines.slice(0, Math.max(1, maxLines)).join('\n')
  } catch {
    return ''
  }
}

/**
 * Read the project's AI configuration synchronously for the preset's system
 * prompt. Missing or invalid files fall back to the built-in defaults.
 */
export function aiConfigSync(cwd: string | undefined): AiConfig {
  if (cwd === undefined || cwd === '') return normalizeAiConfig(undefined)
  try {
    const raw = JSON.parse(readFileSync(path.join(cwd, AI_CONFIG_FILE), 'utf8'))
    return normalizeAiConfig(raw)
  } catch {
    return normalizeAiConfig(undefined)
  }
}
