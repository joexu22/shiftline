import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { createSpawnSession, STEP } from '../src/spawn-adapter.js'

const root = new URL('..', import.meta.url)

test('spawn-adapter.js stays free of page-shell APIs', async () => {
  const source = await readFile(new URL('src/spawn-adapter.js', root), 'utf8')
  assert.equal(/\bwindow\b/.test(source), false)
  assert.equal(/\bdocument\b/.test(source), false)
  assert.equal(/\blocalStorage\b/.test(source), false)
  assert.equal(typeof globalThis.document, 'undefined')
  assert.equal(typeof globalThis.localStorage, 'undefined')
})

test('deterministic stepping reaches victory and defeat', () => {
  const weak = {
    name: 'Glass Dummy',
    max: 900,
    limit: 40,
    threshold: 160,
    stagger: 8,
    chainResistance: 0,
    phases: [{ at: 1, pattern: [0] }],
    moves: [{ name: 'Tap', kind: 'physical', time: 6, power: 20, all: false }],
  }
  const winA = createSpawnSession({ enemy: weak, seed: 7, boss: 'custom' })
  const winB = createSpawnSession({ enemy: weak, seed: 7, boss: 'custom' })
  for (let i = 0; i < 800 && !winA.getRenderState().result; i++) {
    winA.step(STEP)
    winB.step(STEP)
  }
  assert.equal(winA.getRenderState().result, 'victory')
  assert.deepEqual(winA.getRenderState(), winB.getRenderState())

  const lethal = {
    name: 'Ash Fall',
    max: 80000,
    limit: 20,
    threshold: 200,
    stagger: 9,
    chainResistance: 0,
    phases: [{ at: 1, pattern: [0] }],
    moves: [{ name: 'Ruin', kind: 'physical', time: 0.4, power: 4000, all: true }],
  }
  const lose = createSpawnSession({
    enemy: lethal,
    roster: [{ name: 'Wisp', max: 30, attack: 0.2, charge: 1, color: '#fff' }],
    seed: 3,
  })
  for (let i = 0; i < 500 && !lose.getRenderState().result; i++) lose.step(STEP)
  assert.ok(['defeat', 'timeout'].includes(lose.getRenderState().result))
})

test('paradigm shifts, tactical pause, and surge overdrive', () => {
  const session = createSpawnSession({ boss: 'trial', seed: 11 })
  session.step(STEP, { paradigm: 2 })
  assert.equal(session.getRenderState().paradigm, 2)
  const before = session.getRenderState().elapsed
  session.step(0.2, { paused: true })
  session.step(0.2)
  assert.equal(session.getRenderState().elapsed, before)
  assert.equal(session.getRenderState().statusText, 'paused')
  session.step(STEP, { paused: false, allySurge: 100 })
  assert.equal(session.getRenderState().surge, 100)
  session.step(STEP, { surge: true })
  const after = session.getRenderState()
  assert.equal(after.surge, 0)
  assert.ok(after.elapsed > before)
  session.step(STEP, { restart: true })
  assert.equal(session.getRenderState().elapsed, 0)
  assert.equal(session.getRenderState().paradigm, 1)
})

test('npm run build:spawn writes the Bring-a-Game bundle', async () => {
  const ran = spawnSync('npm', ['run', 'build:spawn'], { cwd: root.pathname, encoding: 'utf8' })
  assert.equal(ran.status, 0, ran.stderr || ran.stdout)
  const spec = await readFile(new URL('spawn-export/source/GAME-SPEC.md', root), 'utf8')
  const assets = await readFile(new URL('spawn-export/source/ASSETS.md', root), 'utf8')
  const bundle = await readFile(new URL('spawn-export/spawn/spawn-adapter.js', root), 'utf8')
  assert.match(spec, /Render loop/)
  assert.match(spec, /Combat rules/)
  assert.match(assets, /assets\/cinder-rush\.mp3/)
  assert.match(assets, /\/cdn\//)
  assert.match(bundle, /createSpawnSession/)
  assert.equal(/\bfrom\s+['"]\.\.?\//.test(bundle), false)
  await stat(new URL('spawn-export/spawn/arena.js', root))
  await stat(new URL('spawn-export/spawn/hud.js', root))
  await stat(new URL('spawn-export/source/src/combat.js', root))
})
