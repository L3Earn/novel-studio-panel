/**
 * Build the Novel Panel bundle: Host ESM entry and the DSH browser client module.
 * React stays external to share the shell's instance; everything else is bundled.
 */
import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const pkg = JSON.parse(await readFile(path.join(here, 'package.json'), 'utf8'))
const EXTERNAL = ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client']

await build({
  absWorkingDir: here,
  entryPoints: [path.join(here, 'src/host.ts')],
  outfile: path.join(here, 'index.js'),
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: ['node22'],
  logLevel: 'warning',
  legalComments: 'none',
})

// Agent-scope plugin for the novel-studio preset (tool restriction + context).
await build({
  absWorkingDir: here,
  entryPoints: [path.join(here, 'src/preset.ts')],
  outfile: path.join(here, 'preset.js'),
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: ['node22'],
  logLevel: 'warning',
  legalComments: 'none',
})

const result = await build({
  absWorkingDir: here,
  entryPoints: [path.join(here, 'src/client.tsx')],
  outfile: path.join(here, 'client.cjs'),
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'browser',
  target: ['chrome120'],
  jsx: 'automatic',
  external: EXTERNAL,
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.css': 'text' },
  minify: true,
  legalComments: 'none',
  logLevel: 'warning',
})

const body = result.outputFiles[0].text
const wrapped = `window.__ModuleLoader__.load({
  id: ${JSON.stringify(pkg.name)},
  factory(require) {
    var module = { exports: {} };
    var exports = module.exports;
${body}
    return module.exports;
  },
});
`
await writeFile(path.join(here, 'client.js'), wrapped)
console.log(`client.js ${(Buffer.byteLength(wrapped) / 1024).toFixed(0)} KiB`)
console.log(`index.js  ${((await readFile(path.join(here, 'index.js'))).length / 1024).toFixed(0)} KiB`)
console.log(`preset.js ${((await readFile(path.join(here, 'preset.js'))).length / 1024).toFixed(0)} KiB`)
