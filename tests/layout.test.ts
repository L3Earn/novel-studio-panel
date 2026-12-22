import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  addPanel,
  defaultLayout,
  findPanel,
  listPanels,
  movePanel,
  presetLayout,
  removePanel,
  setRatio,
  splitPanel,
  validateLayout,
} from '../src/layout.ts'

test('default layout has outline, editor, chat', () => {
  const layout = defaultLayout()
  assert.deepEqual(listPanels(layout.root).map(panel => panel.kind), ['outline', 'editor', 'chat'])
  assert.equal(layout.activePanelId, 'p-editor')
})

test('split, add, move, resize, remove keep the tree valid', () => {
  let layout = defaultLayout()
  layout = splitPanel(layout, 'p-editor', 'row', 'editor')
  assert.equal(listPanels(layout.root).length, 4)

  layout = addPanel(layout, 'chat')
  assert.equal(listPanels(layout.root).length, 5)

  const [first, second] = listPanels(layout.root)
  layout = movePanel(layout, first.id, second.id, 'left')
  assert.equal(listPanels(layout.root).length, 5)

  const split = layout.root.type === 'split' ? layout.root : null
  assert.ok(split)
  layout = setRatio(layout, split.id, 0.5)
  assert.equal(layout.root.type === 'split' ? layout.root.ratio : -1, 0.5)

  const active = layout.activePanelId
  assert.ok(active)
  assert.equal(findPanel(layout.root, active)?.id, active)
  layout = removePanel(layout, active)
  assert.equal(listPanels(layout.root).length, 4)
  assert.ok(validateLayout(layout))
})

test('validateLayout rejects malformed layouts', () => {
  assert.equal(validateLayout(null), null)
  assert.equal(validateLayout({ root: { type: 'panel', panel: { id: 'a', kind: 'editor' } } }), null)
  assert.equal(validateLayout({ root: { type: 'split', id: 's', dir: 'row', ratio: 0.5, children: [] } }), null)
  const good = validateLayout({ root: { type: 'panel', panel: { id: 'a', kind: 'editor', params: {} } }, activePanelId: 'missing' })
  assert.ok(good)
  assert.equal(good.activePanelId, 'a')
})

test('companion preset adds the live notes panel next to the editor', () => {
  const layout = presetLayout('companion')
  assert.deepEqual(listPanels(layout.root).map(panel => panel.kind), ['outline', 'editor', 'companion'])
  assert.ok(layout.activePanelId)
})
