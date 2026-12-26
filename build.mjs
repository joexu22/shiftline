import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { hostedFiles, writeTree } from './scripts/hosted.mjs'

const output = (name) => fileURLToPath(new URL(name, import.meta.url))
const files = await hostedFiles()
await writeTree(output('dist'), files)
await writeTree(output('public'), files)

// The standalone file embeds the same assets that the hosted game loads by name.
const page = files.get('index.html').toString()
const ofl = files.get('PressStart2P-OFL.txt').toString()
const track = files.get('cinder-rush.mp3')
function embed(dir, mime) {
  const entries = {}
  for (const [path, data] of files) {
    if (!path.startsWith(dir + '/')) continue
    const name = path.slice(dir.length + 1, path.lastIndexOf('.'))
    entries[name] = 'data:' + mime + ';base64,' + data.toString('base64')
  }
  return entries
}
const art = embed('art', 'image/jpeg')
const themes = embed('themes', 'audio/mpeg')
const letters = embed('letters', 'image/png')
const voice = embed('voice', 'audio/mpeg')
await writeFile(
  output('Shiftline.html'),
  page
    .replace('</head>', () => `<!--\n${ofl.replaceAll('--', '- -')}\n--></head>`)
    .replace('cinder-rush.mp3', () => 'data:audio/mpeg;base64,' + track.toString('base64'))
    .replace('<div id="screen">', () => `<script>window.SHIFTLINE_ART=${JSON.stringify(art)};window.SHIFTLINE_THEMES=${JSON.stringify(themes)};window.SHIFTLINE_LETTERS=${JSON.stringify(letters)};window.SHIFTLINE_VOICE=${JSON.stringify(voice)}</script>\n<div id="screen">`),
)
