/**
 * Recursive panel layout tree for the novel workbench. Pure logic, no React.
 */

export interface PanelInstance {
  id: string
  kind: string
  params: Record<string, unknown>
}

export interface PanelNode {
  type: 'panel'
  panel: PanelInstance
}

export interface SplitNode {
  type: 'split'
  id: string
  dir: 'row' | 'column'
  ratio: number
  children: [LayoutNode, LayoutNode]
}

export type LayoutNode = PanelNode | SplitNode

export interface LayoutState {
  root: LayoutNode
  activePanelId: string | null
}

export type DropZone = 'left' | 'right' | 'top' | 'bottom' | 'center'

let sequence = 0

export function newId(prefix: string): string {
  sequence += 1
  return `${prefix}-${Date.now().toString(36)}-${sequence.toString(36)}`
}

export function panelNode(id: string, kind: string, params: Record<string, unknown> = {}): PanelNode {
  return { type: 'panel', panel: { id, kind, params } }
}

export function defaultLayout(): LayoutState {
  const root: LayoutNode = {
    type: 'split',
    id: 'split-root',
    dir: 'row',
    ratio: 0.2,
    children: [
      panelNode('p-outline', 'outline'),
      {
        type: 'split',
        id: 'split-main',
        dir: 'row',
        ratio: 0.62,
        children: [
          panelNode('p-editor', 'editor'),
          panelNode('p-chat', 'chat'),
        ],
      },
    ],
  }
  return { root, activePanelId: 'p-editor' }
}

export type LayoutPreset = 'default' | 'focus' | 'outline' | 'writeChat' | 'companion'

/** One-click panel combinations for common writing modes. */
export function presetLayout(kind: LayoutPreset): LayoutState {
  if (kind === 'default') return defaultLayout()
  if (kind === 'focus') {
    const editor = panelNode(newId('panel'), 'editor')
    return { root: editor, activePanelId: editor.panel.id }
  }
  if (kind === 'outline') {
    const outline = panelNode(newId('panel'), 'outline')
    const editor = panelNode(newId('panel'), 'editor')
    return {
      root: { type: 'split', id: newId('split'), dir: 'row', ratio: 0.25, children: [outline, editor] },
      activePanelId: editor.panel.id,
    }
  }
  if (kind === 'companion') {
    const outline = panelNode(newId('panel'), 'outline')
    const editor = panelNode(newId('panel'), 'editor')
    const companion = panelNode(newId('panel'), 'companion')
    return {
      root: {
        type: 'split',
        id: newId('split'),
        dir: 'row',
        ratio: 0.2,
        children: [
          outline,
          {
            type: 'split',
            id: newId('split'),
            dir: 'row',
            ratio: 0.62,
            children: [editor, companion],
          },
        ],
      },
      activePanelId: editor.panel.id,
    }
  }
  const editor = panelNode(newId('panel'), 'editor')
  const chat = panelNode(newId('panel'), 'chat')
  return {
    root: { type: 'split', id: newId('split'), dir: 'row', ratio: 0.62, children: [editor, chat] },
    activePanelId: editor.panel.id,
  }
}

export function listPanels(node: LayoutNode): PanelInstance[] {
  if (node.type === 'panel') return [node.panel]
  return [...listPanels(node.children[0]), ...listPanels(node.children[1])]
}

export function firstPanelId(node: LayoutNode): string | null {
  if (node.type === 'panel') return node.panel.id
  return firstPanelId(node.children[0]) ?? firstPanelId(node.children[1])
}

export function findPanel(node: LayoutNode, panelId: string): PanelInstance | null {
  if (node.type === 'panel') return node.panel.id === panelId ? node.panel : null
  return findPanel(node.children[0], panelId) ?? findPanel(node.children[1], panelId)
}

function mapPanels(node: LayoutNode, map: (panel: PanelInstance) => PanelInstance): LayoutNode {
  if (node.type === 'panel') {
    const next = map(node.panel)
    return next === node.panel ? node : { type: 'panel', panel: next }
  }
  const left = mapPanels(node.children[0], map)
  const right = mapPanels(node.children[1], map)
  return left === node.children[0] && right === node.children[1] ? node : { ...node, children: [left, right] }
}

function replaceNode(node: LayoutNode, targetId: string, replace: (target: LayoutNode) => LayoutNode): LayoutNode {
  if (node.type === 'panel') return node.panel.id === targetId ? replace(node) : node
  if (node.id === targetId) return replace(node)
  const left = replaceNode(node.children[0], targetId, replace)
  const right = replaceNode(node.children[1], targetId, replace)
  return left === node.children[0] && right === node.children[1] ? node : { ...node, children: [left, right] }
}

function removeNode(node: LayoutNode, targetId: string): LayoutNode | null {
  if (node.type === 'panel') return node.panel.id === targetId ? null : node
  const left = removeNode(node.children[0], targetId)
  const right = removeNode(node.children[1], targetId)
  if (left === null && right === null) return null
  if (left === null) return right
  if (right === null) return left
  if (left === node.children[0] && right === node.children[1]) return node
  return { ...node, children: [left, right] }
}

export function setActivePanel(state: LayoutState, panelId: string | null): LayoutState {
  if (panelId !== null && findPanel(state.root, panelId) === null) return state
  return state.activePanelId === panelId ? state : { ...state, activePanelId: panelId }
}

export function setRatio(state: LayoutState, splitId: string, ratio: number): LayoutState {
  const clamped = Math.min(0.9, Math.max(0.1, ratio))
  const root = replaceNode(state.root, splitId, (node) => {
    if (node.type !== 'split' || Math.abs(node.ratio - clamped) < 0.0005) return node
    return { ...node, ratio: clamped }
  })
  return root === state.root ? state : { ...state, root }
}

export function splitPanel(state: LayoutState, panelId: string, dir: 'row' | 'column', kind: string, params: Record<string, unknown> = {}): LayoutState {
  const existing = findPanel(state.root, panelId)
  if (!existing) return state
  const created = panelNode(newId('panel'), kind, params)
  const root = replaceNode(state.root, panelId, node => ({
    type: 'split',
    id: newId('split'),
    dir,
    ratio: 0.5,
    children: [node, created],
  }))
  return { root, activePanelId: created.panel.id }
}

export function addPanel(state: LayoutState, kind: string, params: Record<string, unknown> = {}): LayoutState {
  const target = state.activePanelId ?? firstPanelId(state.root)
  if (target === null || findPanel(state.root, target) === null) {
    const created = panelNode(newId('panel'), kind, params)
    return { root: created, activePanelId: created.panel.id }
  }
  return splitPanel(state, target, 'row', kind, params)
}

export function removePanel(state: LayoutState, panelId: string): LayoutState {
  const root = removeNode(state.root, panelId)
  if (root === null) return state
  const activePanelId = state.activePanelId === panelId ? firstPanelId(root) : state.activePanelId
  return { root, activePanelId }
}

export function movePanel(state: LayoutState, dragId: string, targetId: string, zone: DropZone): LayoutState {
  if (dragId === targetId) return state
  const dragPanel = findPanel(state.root, dragId)
  const targetPanel = findPanel(state.root, targetId)
  if (!dragPanel || !targetPanel) return state
  if (zone === 'center') {
    const root = mapPanels(state.root, (panel) => {
      if (panel.id === dragId) return targetPanel
      if (panel.id === targetId) return dragPanel
      return panel
    })
    return { root, activePanelId: dragId }
  }
  const pruned = removeNode(state.root, dragId)
  if (pruned === null) return state
  const dragNode = panelNode(dragId, dragPanel.kind, dragPanel.params)
  const root = replaceNode(pruned, targetId, (node) => {
    if (node.type !== 'panel') return node
    const dir: 'row' | 'column' = zone === 'left' || zone === 'right' ? 'row' : 'column'
    const children: [LayoutNode, LayoutNode] = zone === 'left' || zone === 'top' ? [dragNode, node] : [node, dragNode]
    return { type: 'split', id: newId('split'), dir, ratio: 0.5, children }
  })
  return { root, activePanelId: dragId }
}

export function setPanelParams(state: LayoutState, panelId: string, params: Record<string, unknown>): LayoutState {
  const root = mapPanels(state.root, (panel) => {
    if (panel.id !== panelId) return panel
    const next = { ...panel.params, ...params }
    return { ...panel, params: next }
  })
  return root === state.root ? state : { ...state, root }
}

/** Validate a layout loaded from browser storage. */
export function validateLayout(value: unknown): LayoutState | null {
  if (typeof value !== 'object' || value === null) return null
  const candidate = value as Partial<LayoutState>
  if (typeof candidate.root !== 'object' || candidate.root === null) return null
  const ids = new Set<string>()
  const validNode = (node: unknown, depth: number): node is LayoutNode => {
    if (depth > 40 || typeof node !== 'object' || node === null) return false
    const typed = node as Record<string, unknown>
    if (typed.type === 'panel') {
      const panel = typed.panel as Record<string, unknown> | undefined
      if (!panel || typeof panel.id !== 'string' || typeof panel.kind !== 'string' || ids.has(panel.id)) return false
      if (typeof panel.params !== 'object' || panel.params === null) return false
      ids.add(panel.id)
      return true
    }
    if (typed.type === 'split') {
      if (typeof typed.id !== 'string' || (typed.dir !== 'row' && typed.dir !== 'column')) return false
      if (typeof typed.ratio !== 'number' || !Number.isFinite(typed.ratio)) return false
      const children = typed.children
      if (!Array.isArray(children) || children.length !== 2) return false
      return validNode(children[0], depth + 1) && validNode(children[1], depth + 1)
    }
    return false
  }
  if (!validNode(candidate.root, 0)) return null
  const active = typeof candidate.activePanelId === 'string' && ids.has(candidate.activePanelId)
    ? candidate.activePanelId
    : firstPanelId(candidate.root)
  return { root: candidate.root, activePanelId: active }
}
