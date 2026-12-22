/**
 * Live companion mode pure logic: split a scene into paragraphs and decide
 * which completed paragraphs are long enough for background commentary.
 * No React, no Node imports.
 */

export interface CompanionParagraph {
  /** Stable hash of the paragraph text (same text -> same key). */
  key: string
  text: string
  /** Offsets of the trimmed paragraph in the source text. */
  start: number
  end: number
  chars: number
  /** Estimated visual lines (about 40 characters per line). */
  lines: number
}

export interface CompanionParagraphOptions {
  minChars: number
  minLines: number
}

/** A saved live-commentary card. */
export interface CompanionComment {
  id: string
  sceneId: string
  actionId: string
  actionLabel: string
  paragraph: string
  text: string
  createdAt: string
}

export const COMPANION_CHARS_PER_LINE = 40

const TERMINAL_PUNCTUATION = /[。！？…!?.;；」』”"')）]$/u

function hashText(text: string): string {
  let hash = 0x811c9dc5
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16).padStart(8, '0')
}

/**
 * Return completed paragraphs that meet the character or estimated-line
 * threshold. Paragraphs are newline-delimited; a paragraph is considered
 * completed once it is followed by a newline or ends with terminal punctuation.
 */
export function findCompanionParagraphs(text: string, options: CompanionParagraphOptions): CompanionParagraph[] {
  const paragraphs: CompanionParagraph[] = []
  let start = 0
  for (let index = 0; index <= text.length; index += 1) {
    if (index !== text.length && text[index] !== '\n') continue
    const line = text.slice(start, index)
    const lineStart = start
    const lineEnd = index
    start = index + 1
    const trimmed = line.trim()
    if (trimmed === '') continue
    const leading = line.length - line.trimStart().length
    const paragraphStart = lineStart + leading
    const paragraphEnd = paragraphStart + trimmed.length
    const chars = trimmed.length
    const lines = Math.max(1, Math.ceil(chars / COMPANION_CHARS_PER_LINE))
    const completed = lineEnd < text.length || TERMINAL_PUNCTUATION.test(trimmed)
    if (!completed) continue
    if (chars < options.minChars && lines < options.minLines) continue
    paragraphs.push({
      key: hashText(trimmed),
      text: trimmed,
      start: paragraphStart,
      end: paragraphEnd,
      chars,
      lines,
    })
  }
  return paragraphs
}
