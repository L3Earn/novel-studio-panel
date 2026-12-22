import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import yaml from 'js-yaml'

const root = path.resolve(import.meta.dirname, '..')
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))

test('package manifest is a publishable DSH bundle', () => {
  assert.equal(pkg.name, 'dsh-novel-panel')
  assert.notEqual(pkg.private, true)
  assert.match(pkg.version, /^\d+\.\d+\.\d+/)
  assert.equal(pkg.engines?.dsh, '^0.3.0-rc.2')
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh?.client?.platform, 'web')
  assert.equal(pkg.exports?.['./client'], './client.js')
  assert.equal(pkg.exports?.['./preset'], './preset.js')
  assert.equal(pkg.exports?.['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.exports?.['./icon'], './icon.svg')
  for (const entry of ['index.js', 'client.js', 'preset.js', 'cordis.patch.yml', 'locale/*.json', 'docs', 'icon.svg', 'CHANGELOG.md', 'LICENSE']) {
    assert.ok(pkg.files.includes(entry), `files includes ${entry}`)
  }
})

test('bundle patch inserts the Host row and preset from the package', async () => {
  const patch = yaml.load(await readFile(path.join(root, 'cordis.patch.yml'), 'utf8')) as any[]
  const rows = patch.flatMap(layer => Array.isArray(layer?.insert) ? layer.insert : [])
  assert.ok(rows.some(row => row.id === 'novel-panel' && row.name === 'dsh-novel-panel'))
  const preset = rows.find(row => row.id === 'preset-novel-studio')
  assert.ok(preset)
  const presetPlugin = preset.config.plugins.find((plugin: any) => plugin.id === 'novel-panel-preset')
  assert.equal(presetPlugin.name, 'dsh-novel-panel/preset')
})

test('locale files expose display metadata', async () => {
  for (const locale of ['en', 'zh']) {
    const data = JSON.parse(await readFile(path.join(root, 'locale', `${locale}.json`), 'utf8'))
    assert.equal(typeof data.meta?.title, 'string')
    assert.ok(data.meta.title.length > 0)
    assert.equal(typeof data.meta?.description, 'string')
    assert.ok(data.meta.description.length > 0)
  }
})

test('built client module id matches the package name', async () => {
  const client = await readFile(path.join(root, 'client.js'), 'utf8')
  assert.ok(client.includes(`id: ${JSON.stringify(pkg.name)}`))
})

test('built Host and preset entries stay loadable with only required services', async () => {
  const host = await import('../index.js') as any
  assert.equal(typeof host.apply, 'function')
  assert.deepEqual(host.inject, ['tools', 'connection'])
  assert.ok(!host.inject.includes('llm'))
  assert.ok(!host.inject.includes('agentDefaultModel'))
  const preset = await import('../preset.js') as any
  assert.equal(typeof preset.apply, 'function')
  assert.deepEqual(preset.inject, ['tools', 'systemPrompt'])
  assert.ok(!preset.inject.includes('workingDirectory'))
})
