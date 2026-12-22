#!/usr/bin/env node
/**
 * Verify that this package is ready for DSH Plugin Manager / Plugin Market
 * install, upgrade and uninstall: manifest, compatibility range, exported
 * display resources, bundle patch rows and the packed file list.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import yaml from 'js-yaml'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const errors = []
const ok = []
const check = (condition, message) => {
  if (condition) ok.push(message)
  else errors.push(message)
}
const fileExists = (rel) => {
  const full = path.join(root, rel)
  return existsSync(full) && statSync(full).isFile()
}

// Publishable identity (the market generator skips private packages and packages without a bundle manifest).
check(typeof pkg.name === 'string' && /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/.test(pkg.name), `npm package name is valid: ${pkg.name}`)
check(!pkg.name.startsWith('@local/'), 'package name is not tied to the local @local scope')
check(pkg.private !== true, 'package is not private')
check(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(pkg.version), `version is exact SemVer: ${pkg.version}`)
check(pkg.license === 'MIT' && fileExists('LICENSE'), 'MIT license is declared and LICENSE is present')

// DSH compatibility declaration.
const dshRange = pkg.engines?.dsh
check(typeof dshRange === 'string' && dshRange.trim() !== '' && !dshRange.includes('workspace:'), `engines.dsh is declared: ${dshRange}`)
if (dshRange && process.env.DSH_INSTALL_DIR) {
  const installManifest = path.join(process.env.DSH_INSTALL_DIR, 'package.json')
  if (existsSync(installManifest)) {
    const installPkg = JSON.parse(readFileSync(installManifest, 'utf8'))
    if (installPkg.name === '@deepseek-ai/dsh' && installPkg.version) {
      check(satisfiesRange(installPkg.version, dshRange), `running DSH ${installPkg.version} satisfies engines.dsh ${dshRange}`)
    }
  }
}

// Bundle manifest, exports and built entries.
check(typeof pkg.dsh?.bundle?.patch === 'string' && fileExists(pkg.dsh.bundle.patch), `dsh.bundle.patch exists: ${pkg.dsh?.bundle?.patch}`)
check(pkg.dsh?.client?.platform === 'web', 'dsh.client.platform is web')
check(pkg.exports?.['.'] && fileExists(pkg.exports['.']), 'Host entry export exists')
check(pkg.exports?.['./client'] && fileExists(pkg.exports['./client']), 'Client entry export exists')
check(pkg.exports?.['./preset'] && fileExists(pkg.exports['./preset']), 'Preset plugin export exists')
check(pkg.exports?.['./locale/*.json'] === './locale/*.json', 'locale files are exported')
check(pkg.exports?.['./icon'] === './icon.svg', 'icon is exported')

// Display metadata.
for (const locale of ['en', 'zh']) {
  const rel = `locale/${locale}.json`
  if (!fileExists(rel)) { errors.push(`missing locale file: ${rel}`); continue }
  try {
    const data = JSON.parse(readFileSync(path.join(root, rel), 'utf8'))
    check(typeof data.meta?.title === 'string' && data.meta.title.trim() !== '', `${rel} has meta.title`)
    check(typeof data.meta?.description === 'string' && data.meta.description.trim() !== '', `${rel} has meta.description`)
  } catch (error) { errors.push(`${rel} is not valid JSON: ${error.message}`) }
}
const iconPath = path.join(root, 'icon.svg')
if (fileExists('icon.svg')) {
  const bytes = readFileSync(iconPath)
  check(bytes.length > 0 && bytes.length <= 256 * 1024, `icon is within 256 KiB (${bytes.length} bytes)`)
  check(/^\s*(?:<svg\b|<\?xml\b)/i.test(bytes.toString('utf8', 0, 256)), 'icon.svg is a valid SVG image')
} else errors.push('missing icon.svg')

// Bundle patch rows and client module id.
if (fileExists('cordis.patch.yml')) {
  const patch = yaml.load(readFileSync(path.join(root, 'cordis.patch.yml'), 'utf8'))
  const rows = Array.isArray(patch) ? patch.flatMap(layer => Array.isArray(layer?.insert) ? layer.insert : []) : []
  const allNames = []
  const collect = (value) => {
    if (Array.isArray(value)) { for (const item of value) collect(item); return }
    if (value && typeof value === 'object') {
      if (typeof value.name === 'string') allNames.push(value.name)
      for (const child of Object.values(value)) collect(child)
    }
  }
  collect(patch)
  check(allNames.includes(pkg.name), `patch inserts the Host row for ${pkg.name}`)
  check(allNames.includes(`${pkg.name}/preset`), 'patch mounts the preset plugin from the package')
} else errors.push('missing cordis.patch.yml')
if (fileExists('client.js')) {
  const client = readFileSync(path.join(root, 'client.js'), 'utf8')
  check(client.includes(`id: ${JSON.stringify(pkg.name)}`), 'client module id matches the package name')
}

// Files array and packed tarball contents.
const files = Array.isArray(pkg.files) ? pkg.files : []
for (const required of ['index.js', 'client.js', 'preset.js', 'cordis.patch.yml', 'locale/*.json', 'docs', 'icon.svg', 'CHANGELOG.md', 'LICENSE']) {
  check(files.includes(required), `files includes ${required}`)
}
try {
  const raw = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  const packed = JSON.parse(raw)[0]
  const names = new Set((packed?.files ?? []).map(entry => entry.path))
  for (const required of ['package.json', 'index.js', 'client.js', 'preset.js', 'cordis.patch.yml', 'locale/en.json', 'locale/zh.json', 'icon.svg', 'README.md', 'CHANGELOG.md', 'LICENSE']) {
    check(names.has(required), `packed tarball contains ${required}`)
  }
  check(![...names].some(name => name.startsWith('node_modules/') || name.startsWith('.e2e/') || name.startsWith('src/')), 'packed tarball excludes development-only paths')
} catch (error) {
  errors.push(`npm pack --dry-run failed: ${error.message}`)
}

if (errors.length > 0) {
  console.error('Market readiness check failed:')
  for (const message of errors) console.error(`  - ${message}`)
  process.exit(1)
}
console.log(`Market readiness OK (${ok.length} checks): ${pkg.name}@${pkg.version}, engines.dsh ${dshRange}`)

// Minimal SemVer range check (exact, ^, ~, comparisons and ||).
function parseVersion(input) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(input).trim())
  if (!match) return null
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.') : [],
  }
}
function compareIdentifiers(a, b) {
  const aNum = /^\d+$/.test(a), bNum = /^\d+$/.test(b)
  if (aNum && bNum) return Number(a) - Number(b)
  if (aNum) return -1
  if (bNum) return 1
  return a < b ? -1 : a > b ? 1 : 0
}
function compareVersions(a, b) {
  if (a.major !== b.major) return a.major - b.major
  if (a.minor !== b.minor) return a.minor - b.minor
  if (a.patch !== b.patch) return a.patch - b.patch
  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0
  if (a.prerelease.length === 0) return 1
  if (b.prerelease.length === 0) return -1
  for (let index = 0; index < Math.max(a.prerelease.length, b.prerelease.length); index += 1) {
    if (a.prerelease[index] === undefined) return -1
    if (b.prerelease[index] === undefined) return 1
    const diff = compareIdentifiers(a.prerelease[index], b.prerelease[index])
    if (diff !== 0) return diff
  }
  return 0
}
function satisfiesRange(versionText, rangeText) {
  const version = parseVersion(versionText)
  if (!version) return false
  return String(rangeText).split('||').some((branch) => {
    const tokens = branch.trim().split(/\s+/).filter(Boolean)
    if (tokens.length === 0) return false
    return tokens.every((token) => {
      if (token === '*' || token === 'x') return true
      const caret = /^\^(.+)$/.exec(token)
      const tilde = /^~(.+)$/.exec(token)
      const comparator = /^(>=|<=|>|<|=)?(.+)$/.exec(token)
      if (caret) {
        const base = parseVersion(caret[1])
        if (!base) return false
        const upper = base.major > 0
          ? { major: base.major + 1, minor: 0, patch: 0, prerelease: [] }
          : base.minor > 0
            ? { major: 0, minor: base.minor + 1, patch: 0, prerelease: [] }
            : { major: 0, minor: 0, patch: base.patch + 1, prerelease: [] }
        return compareVersions(version, base) >= 0 && compareVersions(version, upper) < 0
      }
      if (tilde) {
        const base = parseVersion(tilde[1])
        if (!base) return false
        const upper = { major: base.major, minor: base.minor + 1, patch: 0, prerelease: [] }
        return compareVersions(version, base) >= 0 && compareVersions(version, upper) < 0
      }
      if (!comparator) return false
      const op = comparator[1] ?? '='
      const base = parseVersion(comparator[2])
      if (!base) return false
      const diff = compareVersions(version, base)
      if (op === '>=') return diff >= 0
      if (op === '<=') return diff <= 0
      if (op === '>') return diff > 0
      if (op === '<') return diff < 0
      return diff === 0
    })
  })
}
