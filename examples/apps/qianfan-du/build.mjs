import { execFileSync } from 'node:child_process'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { zipSync } from 'fflate'
import { build } from 'vite'
import { packContainer } from '../../../tools/container-manifest/src/index.ts'
import { prepareGraphics } from './graphics/prepare.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const repo = resolve(root, '../../..')
const output = join(repo, 'artifacts/qianfan-du')
const src = await prepareGraphics(join(repo, '.cache/qianfan-du'))
const alias = {
  '@wevu/pixijs/2d': join(src, '2d/index.ts'),
  '@wevu/pixijs/game': join(src, 'gameEntry.ts'),
}
const tsconfig = join(output, 'tsconfig.json')
const game = join(output, 'game')
const web = join(output, 'web')
const pack = join(output, 'pack')
const license = join(root, 'graphics/LICENSE.upstream')
const banner = `/*! @wevu/pixijs\n${await readFile(license, 'utf8')}*/\n`
const common = {
  root, configFile: false, resolve: { alias }, base: './',
  plugins: [{
    name: 'qianfan-du-license',
    enforce: 'post',
    generateBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type === 'chunk') file.code = banner + file.code
      }
    },
  }],
}

await mkdir(output, { recursive: true })
await writeFile(tsconfig, JSON.stringify({
  compilerOptions: {
    strict: true, noEmit: true, skipLibCheck: true, target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler',
    types: ['vite/client'], paths: Object.fromEntries(Object.entries(alias).map(([id, path]) => [id, [path]])),
  },
  include: [join(root, 'src/**/*.ts')],
}))
execFileSync(process.execPath, [join(repo, 'node_modules/typescript/bin/tsc'), '-p', tsconfig], { stdio: 'inherit' })
await build({
  ...common,
  publicDir: false,
  build: {
    outDir: game, emptyOutDir: true, target: 'es2018',
    rolldownOptions: {
      input: join(root, 'src/container.ts'),
      output: { format: 'iife', entryFileNames: 'game.js', codeSplitting: false },
    },
  },
})
await copyFile(join(root, 'game.json'), join(game, 'game.json'))
await build({
  ...common,
  build: { outDir: web, emptyOutDir: true, target: 'es2018', modulePreload: false },
})
const result = await packContainer(game, pack, { mode: 'game' })
const files = ['manifest.json', 'capability-matrix.json', 'diagnostics.json', ...[...result.blobs.keys()].sort().map(hash => `blobs/sha256/${hash}`)]
const entries = Object.fromEntries(await Promise.all(files.map(async name => [name, await readFile(join(pack, name))])))
await writeFile(join(output, 'qianfan-du.zip'), zipSync(entries, { mtime: new Date(2000, 0, 1) }))
console.log(`Qianfan Du: ${output} · pack v${result.manifest.schemaVersion} · ${result.manifest.integrity.root}`)
