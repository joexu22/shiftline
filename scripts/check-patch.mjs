// Verify a Patch release tree: patch.json, dist/, public/ sync, then pch if it can run.
import { readFile, readdir, stat } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const fail = (message) => {
  console.error(message)
  process.exit(1)
}

const patch = JSON.parse(await readFile(join(root, 'patch.json'), 'utf8'))
const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
if (patch.project !== 'joe-xu/shiftline') fail('patch.json project must be joe-xu/shiftline')
if (patch.channel !== 'public') fail('patch.json channel must be public')
if (patch.files !== 'dist') fail('patch.json files must be dist')
if (!/^\d+\.\d+\.\d+$/.test(patch.version)) fail('patch.json version must be SemVer')
if (pkg.version !== patch.version) fail(`package.json ${pkg.version} does not match patch.json ${patch.version}`)

const dist = join(root, 'dist')
const required = [
  'index.html',
  'cinder-rush.mp3',
  'PressStart2P-OFL.txt',
  'art',
  'letters',
  'themes',
  'voice',
]
for (const name of required) {
  try {
    await stat(join(dist, name))
  } catch {
    fail(`dist/${name} is missing; run npm run build`)
  }
}
const html = await readFile(join(dist, 'index.html'), 'utf8')
if (!html.includes('cinder-rush.mp3')) fail('dist/index.html is missing the battle theme')
if ((await readdir(join(dist, 'art'))).filter((f) => f.endsWith('.jpg')).length < 1) fail('dist/art has no portraits')

async function listFiles(dir, prefix = '') {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = prefix ? prefix + '/' + entry.name : entry.name
    if (entry.isDirectory()) out.push(...(await listFiles(join(dir, entry.name), rel)))
    else out.push(rel)
  }
  return out.sort()
}

try {
  const distFiles = await listFiles(dist)
  const publicFiles = await listFiles(join(root, 'public'))
  if (distFiles.join('\n') !== publicFiles.join('\n')) fail('public/ is not synced with dist/')
} catch (error) {
  fail('public/ is missing or unreadable: ' + error.message)
}

const pch = join(root, 'node_modules/.bin/pch')
const ran = spawnSync(pch, ['validate'], { cwd: root, encoding: 'utf8' })
if (ran.error && ran.error.code === 'ENOENT') {
  console.log('pch is not installed; local patch.json and dist checks passed')
} else if (ran.status === 0) {
  process.stdout.write(ran.stdout || '')
  console.log('pch validate passed')
} else {
  const text = `${ran.stdout || ''}${ran.stderr || ''}`
  const offline = /ENOTFOUND|ECONN|network|offline|login|sign in|unauthorized|401|403|fetch failed/i.test(text)
  if (offline) {
    console.log('pch validate needs the network or a login; local patch.json and dist checks passed')
  } else {
    process.stderr.write(text)
    fail('pch validate failed')
  }
}

console.log(`patch ${patch.project}@${patch.version} is ready`)
