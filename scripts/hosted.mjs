// Produce the exact hosted files in memory so validation never repairs a stale build.
import { build } from 'esbuild'
import { readFile, readdir, mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tales, spoken, takeId } from '../src/tales.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = (path, encoding) => readFile(join(root, path), encoding)

export async function hostedFiles() {
  const result = await build({
    absWorkingDir: root,
    entryPoints: ['src/app.js'],
    bundle: true,
    format: 'iife',
    target: 'es2021',
    write: false,
  })
  const html = await read('src/index.html', 'utf8')
  const font = (await read('assets/fonts/PressStart2P.ttf')).toString('base64')
  const css = `@font-face{font-family:'Press Start 2P';src:url(data:font/ttf;base64,${font})}\n` +
    (await read('src/style.css', 'utf8')) + (await read('src/screens.css', 'utf8')) + (await read('src/world.css', 'utf8'))
  const page = html
    .replace('/*STYLE*/', () => css)
    .replace('/*GAME*/', () => result.outputFiles[0].text)
  if (!page.includes('cinder-rush.mp3')) throw new Error('Missing audio reference')

  const files = new Map([
    ['index.html', Buffer.from(page)],
    ['PressStart2P-OFL.txt', await read('assets/fonts/PressStart2P-OFL.txt')],
    ['cinder-rush.mp3', await read('assets/cinder-rush.mp3')],
  ])
  for (const [dir, ext] of [['art', '.jpg'], ['themes', '.mp3'], ['letters', '.png']]) {
    for (const file of (await readdir(join(root, 'assets', dir))).sort()) {
      if (file.endsWith(ext)) files.set(dir + '/' + file, await read('assets/' + dir + '/' + file))
    }
  }
  // Only Virgil's opening is voiced in this release.
  for (const [who, words] of spoken(tales.opening.script)) {
    if (who !== 'virgil') continue
    const path = `voice/${takeId(who, words)}.mp3`
    files.set(path, await read('assets/' + path))
  }
  return files
}

export async function writeTree(dir, files) {
  // Never carry files from an earlier release into the next one.
  await rm(dir, { recursive: true, force: true })
  for (const [path, data] of files) {
    const dest = join(dir, path)
    await mkdir(dirname(dest), { recursive: true })
    await writeFile(dest, data)
  }
}

export async function verifyTree(dir, files) {
  const missing = new Set(files.keys())
  async function visit(prefix) {
    for (const entry of await readdir(join(dir, prefix), { withFileTypes: true })) {
      const path = prefix + entry.name
      if (entry.isDirectory()) {
        await visit(path + '/')
        continue
      }
      const file = join(dir, path)
      if (!entry.isFile() || !missing.delete(path)) throw new Error('Unexpected file: ' + file)
      if (!(await readFile(file)).equals(files.get(path))) throw new Error('Stale file: ' + file)
    }
  }
  await visit('')
  if (missing.size) throw new Error('Missing files in ' + dir + ': ' + [...missing].join(', '))
}
