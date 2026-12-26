import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, copyFile, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { verifyTree, writeTree } from '../scripts/hosted.mjs'

async function scratch(t) {
  const dir = await mkdtemp(join(tmpdir(), 'shiftline-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

test('release validation rejects stale bytes, missing assets and leftover files', async t => {
  const dir = join(await scratch(t), 'dist')
  const files = new Map([['index.html', Buffer.from('new')], ['art/ash.jpg', Buffer.from([1, 2])]])
  await writeTree(dir, files)
  await verifyTree(dir, files)
  await writeFile(join(dir, 'index.html'), 'old')
  await assert.rejects(verifyTree(dir, files), /Stale file.*index.html/)
  assert.equal(await readFile(join(dir, 'index.html'), 'utf8'), 'old')
  await writeFile(join(dir, 'index.html'), 'new')
  await rm(join(dir, 'art/ash.jpg'))
  await assert.rejects(verifyTree(dir, files), /Missing files.*ash.jpg/)
  await writeFile(join(dir, 'obsolete.mp3'), 'old')
  await assert.rejects(verifyTree(dir, files), /Unexpected file.*obsolete.mp3/)
  await writeTree(dir, files)
  await verifyTree(dir, files)
})

test('music validates every reference before writing and keeps local tracks private', async t => {
  const root = await scratch(t)
  const dir = join(root, 'music')
  await mkdir(join(dir, 'spawn-temp'), { recursive: true })
  const script = join(dir, 'build-library.mjs')
  await copyFile(new URL('../music/build-library.mjs', import.meta.url), script)
  const run = () => spawnSync(process.execPath, [script], { encoding: 'utf8' })
  const track = { id: 'ash', art: 'cover.jpg', versions: [{ file: 'take.mp3', inGame: 'game.mp3' }] }
  await writeFile(join(dir, 'library.json'), JSON.stringify({ tracks: [track] }))
  const page = join(dir, 'listen.html')
  await writeFile(page, 'previous')
  for (const path of ['cover.jpg', 'take.mp3', 'game.mp3']) {
    const result = run()
    assert.notEqual(result.status, 0)
    assert.ok(result.stderr.includes(path))
    assert.equal(await readFile(page, 'utf8'), 'previous')
    await writeFile(join(root, path), 'media')
  }
  assert.equal(run().status, 0)
  const publicPage = await readFile(page, 'utf8')
  const file = 'music/spawn-temp/ash.mp3'
  await writeFile(join(dir, 'library.local.json'), JSON.stringify({ ash: [{ file }] }))
  assert.notEqual(run().status, 0)
  await writeFile(join(root, file), 'local')
  assert.equal(run().status, 0)
  assert.equal(await readFile(page, 'utf8'), publicPage)
  assert.ok(!publicPage.includes(file))
  assert.ok((await readFile(join(dir, 'listen.local.html'), 'utf8')).includes(file))
})
