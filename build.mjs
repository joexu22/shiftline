import { build } from 'esbuild'
import { readFile, writeFile, mkdir, readdir, cp, rm } from 'node:fs/promises'
import { tales, spoken, takeId } from './src/tales.js'
// The pixel font is open (SIL OFL) and must travel with its licence.
const ofl = await readFile('assets/fonts/PressStart2P-OFL.txt', 'utf8')
const result = await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  format: 'iife',
  target: 'es2021',
  write: false,
})
const html = await readFile('src/index.html', 'utf8')
const font = (await readFile('assets/fonts/PressStart2P.ttf')).toString('base64')
const css = `@font-face{font-family:'Press Start 2P';src:url(data:font/ttf;base64,${font})}\n` + (await readFile('src/style.css', 'utf8')) + (await readFile('src/screens.css', 'utf8')) + (await readFile('src/world.css', 'utf8'))
const page = html
  .replace('/*STYLE*/', () => css)
  .replace('/*GAME*/', () => result.outputFiles[0].text)
if (!page.includes('cinder-rush.mp3')) throw new Error('Missing audio reference')
await mkdir('dist/art', { recursive: true })
await writeFile('dist/index.html', page)
await writeFile('dist/PressStart2P-OFL.txt', ofl)
const track = await readFile('assets/cinder-rush.mp3')
await writeFile('dist/cinder-rush.mp3', track)
// The hosted build loads portraits by name. The standalone file carries them inside.
const art = {}
for (const file of (await readdir('assets/art')).filter((f) => f.endsWith('.jpg'))) {
  const data = await readFile('assets/art/' + file)
  await writeFile('dist/art/' + file, data)
  art[file.slice(0, -4)] = 'data:image/jpeg;base64,' + data.toString('base64')
}
const themes = {}
await mkdir('dist/themes', { recursive: true })
for (const file of (await readdir('assets/themes')).filter((f) => f.endsWith('.mp3'))) {
  const data = await readFile('assets/themes/' + file)
  await writeFile('dist/themes/' + file, data)
  themes[file.slice(0, -4)] = 'data:audio/mpeg;base64,' + data.toString('base64')
}
const letters = {}
await mkdir('dist/letters', { recursive: true })
for (const file of (await readdir('assets/letters')).filter((f) => f.endsWith('.png'))) {
  const data = await readFile('assets/letters/' + file)
  await writeFile('dist/letters/' + file, data)
  letters[file.slice(0, -4)] = 'data:image/png;base64,' + data.toString('base64')
}
// Only the intro is voiced for now.
const voice = {}
await mkdir('dist/voice', { recursive: true })
for (const [who, words] of spoken(tales.opening.script).filter(([w]) => w === 'virgil')) {
  const id = takeId(who, words)
  const data = await readFile(`assets/voice/${id}.mp3`)
  await writeFile(`dist/voice/${id}.mp3`, data)
  voice[id] = 'data:audio/mpeg;base64,' + data.toString('base64')
}
// Hosted static copies of the same files the local preview serves from dist/.
await rm('public', { recursive: true, force: true })
await cp('dist', 'public', { recursive: true })
await writeFile(
  'Shiftline.html',
  page
    .replace('</head>', () => `<!--\n${ofl.replaceAll('--', '- -')}\n--></head>`)
    .replace('cinder-rush.mp3', () => 'data:audio/mpeg;base64,' + track.toString('base64'))
    .replace('<div id="screen">', () => `<script>window.SHIFTLINE_ART=${JSON.stringify(art)};window.SHIFTLINE_THEMES=${JSON.stringify(themes)};window.SHIFTLINE_LETTERS=${JSON.stringify(letters)};window.SHIFTLINE_VOICE=${JSON.stringify(voice)}</script>\n<div id="screen">`),
)
