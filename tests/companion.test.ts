import { test } from 'node:test'
import assert from 'node:assert/strict'
import { findCompanionParagraphs } from '../src/companion.ts'

const options = { minChars: 30, minLines: 3 }
const LONG = '他推开门，雨声随之涌了进来，屋子里一片漆黑，只有窗外的霓虹在墙上晃动，像一只不安的眼睛。'

test('completed long paragraphs are selected and short ones skipped', () => {
  const text = ['短句。', LONG, '这一行还没有结束'].join('\n')
  const paragraphs = findCompanionParagraphs(text, options)
  assert.equal(paragraphs.length, 1)
  assert.equal(paragraphs[0]!.text, LONG)
  assert.equal(paragraphs[0]!.chars, LONG.length)
  assert.ok(paragraphs[0]!.lines >= 2)
  assert.equal(text.slice(paragraphs[0]!.start, paragraphs[0]!.end), LONG)
})

test('line threshold triggers shorter multi-line paragraphs', () => {
  const longLine = 'a'.repeat(120)
  const paragraphs = findCompanionParagraphs(longLine + '\n', { minChars: 500, minLines: 3 })
  assert.equal(paragraphs.length, 1)
  assert.equal(paragraphs[0]!.lines, 3)
  assert.equal(paragraphs[0]!.chars, 120)
})

test('last line without terminal punctuation is not complete; punctuation or newline completes it', () => {
  const noPunctuation = LONG.slice(0, -1)
  assert.equal(findCompanionParagraphs(noPunctuation, options).length, 0)
  assert.equal(findCompanionParagraphs(LONG, options).length, 1)
  assert.equal(findCompanionParagraphs(LONG + '\n', options).length, 1)
})

test('key is stable for identical text and changes when text changes', () => {
  const first = findCompanionParagraphs(LONG + '\n', options)[0]!
  const second = findCompanionParagraphs(LONG + '\n', options)[0]!
  const changed = findCompanionParagraphs(LONG + '夜色很深。\n', options)[0]!
  assert.equal(first.key, second.key)
  assert.notEqual(first.key, changed.key)
})

test('multiple paragraphs preserve order and skip blank lines', () => {
  const text = LONG + '\n\n' + LONG.replace('他推开门', '她推开门') + '\n'
  const paragraphs = findCompanionParagraphs(text, options)
  assert.equal(paragraphs.length, 2)
  assert.ok(paragraphs[0]!.start < paragraphs[1]!.start)
})
