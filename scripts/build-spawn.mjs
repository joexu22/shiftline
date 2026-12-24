// Build a gitignored spawn-export/ bundle for Spawn's Bring-a-Game path.
import { build } from 'esbuild'
import { mkdir, readdir, readFile, rm, writeFile, copyFile, stat } from 'node:fs/promises'
import { dirname, extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'spawn-export')
const sourceOut = join(out, 'source')
const spawnOut = join(out, 'spawn')

const MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.txt': 'text/plain',
}

const TEXT = new Set(['.js', '.css', '.html', '.md', '.json', '.yml', '.yaml', '.txt', '.csv'])

async function walk(dir) {
  const files = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(path)))
    else files.push(path)
  }
  return files
}

function cdnName(rel, mime) {
  const base = rel.replaceAll('\\', '/').replaceAll('/', '-')
  if (mime.startsWith('image/')) return `/cdn/texture-${base}`
  if (mime.startsWith('audio/')) return `/cdn/music-${base.replace(/\.(wav|ogg|flac)$/i, '.mp3')}`
  if (mime.startsWith('font/')) return `/cdn/font-${base}`
  return `/cdn/file-${base}`
}

await rm(out, { recursive: true, force: true })
await mkdir(sourceOut, { recursive: true })
await mkdir(spawnOut, { recursive: true })

const srcRoot = join(root, 'src')
for (const file of await walk(srcRoot)) {
  const ext = extname(file)
  if (!TEXT.has(ext)) continue
  const rel = relative(srcRoot, file)
  const dest = join(sourceOut, 'src', rel)
  await mkdir(dirname(dest), { recursive: true })
  await copyFile(file, dest)
}

const assetRows = []
for (const file of await walk(join(root, 'assets'))) {
  const rel = relative(root, file).replaceAll('\\', '/')
  const mime = MIME[extname(file).toLowerCase()]
  if (!mime) continue
  const bytes = (await stat(file)).size
  assetRows.push({ rel, mime, bytes, cdn: cdnName(rel, mime) })
}
assetRows.sort((a, b) => a.rel.localeCompare(b.rel))

const gameSpec = `# Shiftline game spec

Shiftline is a real-time party RPG. The walking journey and the terrace climb share one fight: three jobs on screen, six paradigms, and a boss that telegraphs a marked cast.

## Render loop

The original HTML5 game draws with Canvas 2D and DOM HUD. Combat itself is a deterministic 20 Hz simulation (\`STEP = 0.05\`) in \`src/combat.js\`. \`src/battle-engine.js\` is the drop-in barrel. \`src/spawn-adapter.js\` wraps that simulation with \`createSpawnSession\`, \`step(dt, inputs)\`, and \`getRenderState()\`. Spawn 7 draws the fight from typed schema fields and an OffscreenCanvas HUD.

## Combat rules

- Party members charge ATB and spend whole slots automatically. Q commits early.
- Keys 1–6 shift the whole party to a paradigm. The first shift restores ATB; later refills wait 12 seconds.
- Chain percentage rises with Ravager and Commando hits. At the stagger threshold the boss freezes and takes extra damage.
- Sentinel Sentry intercepts a marked danger cast. Medic raises and heals. Synergist buffs. Saboteur debuffs and dispels Barrier.
- Surge fills from hits, shifts, and staggers. At 100, Virtue Surge heals and buffs, or Sin Break spends the gauge as one blow.
- Depth 0 with empty specs and empty loot matches the original fights. Depth 1+ scales the enemy and can open a Phase 2 pattern.
- Terrace bosses keep a road: one required tactic before the boss can fall through its seal.

## Inputs

| Input | Effect |
| --- | --- |
| 1–6 | Shift paradigm |
| Space | Tactical pause |
| G | Surge at 100, otherwise Sentry |
| Q | Commit ATB |
| Restart | Reset the current fight |
| Next boss | Advance trial → dummy → terrace bosses → Warden → Sovereign |

On Spawn, pointer hold also adds co-op surge charge with \`+=\`.

## HUD

Show party HP, ATB, and roles; enemy HP, stagger, phase, and danger cast; surge 0–100; active paradigm; DPS; tactical grade; elapsed time; and fight status. \`getRenderState()\` returns those values as flat typed fields (\`p0Hp\`, \`enemyHp\`, \`surge\`, \`paradigm\`, \`dps\`, \`gradeScore\`, \`elapsed\`, \`status\`).

## Assets

Portraits, lettering, themes, voice, the battle theme, and Press Start 2P live under \`assets/\`. \`ASSETS.md\` lists every file, MIME type, byte size, and a placeholder \`/cdn/\` name for Spawn carry.

## Win, loss, multiplayer

Victory: enemy HP reaches 0. Defeat: the whole party is down. Timeout: the fight clock hits the enemy limit. The original game is single-player. On Spawn the arena is shared: every player can shift, pause, and add surge charge. The room wins or loses together. Restart and next boss reset the shared fight.
`

const assetsMd = [
  '# Shiftline assets',
  '',
  'Carry each file by its bytes. The `/cdn/` column is a placeholder name until Spawn answers with the live carry name.',
  '',
  '| Path | MIME | Bytes | CDN |',
  '| --- | --- | ---: | --- |',
  ...assetRows.map((row) => `| \`${row.rel}\` | ${row.mime} | ${row.bytes} | \`${row.cdn}\` |`),
  '',
].join('\n')

await writeFile(join(sourceOut, 'GAME-SPEC.md'), gameSpec)
await writeFile(join(sourceOut, 'ASSETS.md'), assetsMd)

await build({
  entryPoints: [join(root, 'src/spawn-adapter.js')],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  outfile: join(spawnOut, 'spawn-adapter.js'),
  logLevel: 'silent',
})

for (const name of ['arena.yml', 'arena.js', 'hud.js', 'DEPLOY.md', 'world.yml']) {
  let text = await readFile(join(root, 'spawn', name), 'utf8')
  if (name.endsWith('.js')) text = text.replaceAll('../src/spawn-adapter.js', './spawn-adapter.js')
  await writeFile(join(spawnOut, name), text)
}

const bundled = await readFile(join(spawnOut, 'spawn-adapter.js'), 'utf8')
if (/\bfrom\s+['"]\.\.?\//.test(bundled) || /\bimport\s*\(/.test(bundled)) {
  throw new Error('spawn-adapter bundle still has external imports')
}

console.log(`spawn-export ready: ${assetRows.length} assets`)
