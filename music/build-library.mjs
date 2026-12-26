// npm run music builds the public library and an optional private comparison page.
import { readFile, writeFile, stat } from 'node:fs/promises'

const at = new URL('.', import.meta.url)
const { tracks } = JSON.parse(await readFile(new URL('library.json', at), 'utf8'))
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

async function validate(items, local = false) {
  const paths = new Set()
  for (const track of items) {
    if (track.art != null) paths.add(track.art)
    for (const version of track.versions) {
      paths.add(version.file)
      if (version.inGame != null) paths.add(version.inGame)
    }
  }
  for (const path of paths) {
    if (typeof path !== 'string' || !path || path.split('/').some(part => !part || part === '..' || part === '.') || /[?#%\\]/.test(path)) {
      throw new Error('Invalid media path: ' + path)
    }
    if (!local && path.startsWith('music/spawn-temp/')) throw new Error('Keep temporary tracks in library.local.json')
    const info = await stat(new URL('../' + path, at))
    if (!info.isFile() || !info.size) throw new Error('Expected a nonempty media file: ' + path)
  }
}

function render(items) {
  let body = ''
  for (const t of items) {
    let rows = ''
    for (const v of t.versions) {
      const tags = [v.inGame && 'in game', v.status === 'pick' && 'album pick'].filter(Boolean).join(', ')
      const label = v.label + (tags ? ` (${tags})` : '')
      rows += `<label><span>${esc(label)}</span><audio controls preload=none src="../${esc(v.file)}"></audio></label>`
    }
    body += `<section>${t.art ? `<img src="../${esc(t.art)}" alt="">` : '<i></i>'}<div><b>${esc(t.for)} · ${esc(t.title)}</b><p>${esc(t.about)}</p>${rows}</div></section>`
  }
  return `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Shiftline music library</title><style>body{background:#f4ecd6;color:#1c2a48;font:16px system-ui;max-width:900px;margin:30px auto;padding:0 16px}section{display:grid;grid-template-columns:90px 1fr;gap:16px;padding:14px 0;border-top:1px solid #1c2a4833}img{width:90px;height:110px;object-fit:cover;object-position:50% 12%;border-radius:6px}p{margin:2px 0 8px;color:#305870}label{display:flex;align-items:center;gap:10px;margin:4px 0}label span{width:210px}audio{flex:1;min-width:0;height:34px}</style><h1>Shiftline music library</h1><p>Made from library.json. Edit that file, then run npm run music.</p>${body}<script>document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>a!==e.target&&a.pause()),true)</script>\n`
}

const pages = new Map([['listen.html', tracks]])
await validate(tracks)
const extra = await readFile(new URL('library.local.json', at), 'utf8').catch((error) => {
  if (error.code !== 'ENOENT') throw error
  return null
})
if (extra !== null) {
  const local = JSON.parse(extra)
  for (const id of Object.keys(local)) {
    if (!tracks.some(t => t.id === id)) throw new Error('Unknown local track: ' + id)
  }
  const combined = tracks.map(t => ({ ...t, versions: t.versions.concat(local[t.id] ?? []) }))
  await validate(combined, true)
  pages.set('listen.local.html', combined)
}

// Never replace a working page with broken references.
for (const [name, items] of pages) {
  await writeFile(new URL(name, at), render(items))
  const files = items.flatMap(t => t.versions)
  console.log(`${name}: ${items.length} tracks, ${files.length} recordings, ${files.filter(v => v.status === 'pick').length} album picks`)
}
