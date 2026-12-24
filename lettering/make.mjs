// Draws every lettered word in the game as a picture: npm run letters
// Needs the comic font library on this machine. Only the pictures ship, never the fonts.
import { execFileSync } from 'node:child_process'
import { readdir, rm } from 'node:fs/promises'
import { homedir } from 'node:os'
import { tales, spoken } from '../src/tales.js'
import { banners, shout, slug } from '../src/letters.js'
const root = new URL('..', import.meta.url).pathname
const jobs = new Map()
for (const t of Object.values(tales)) {
  jobs.set(slug(t.title), [t.title, 'title'])
  for (const [, words] of spoken(t.script)) if (shout(words)) jobs.set(slug(shout(words)), [shout(words), 'shout'])
}
for (const b of banners) jobs.set(slug(b), [b, 'banner'])
execFileSync('python3', [root + 'lettering/draw.py', homedir() + '/Documents/comic-fonts/library/by-family/', root + 'assets/letters/'], {
  input: JSON.stringify([...jobs].map(([id, [words, kind]]) => ({ id, words, kind }))),
  stdio: ['pipe', 'inherit', 'inherit'],
})
for (const f of await readdir(root + 'assets/letters'))
  if (f.endsWith('.png') && !jobs.has(f.slice(0, -4))) await rm(root + 'assets/letters/' + f)
console.log(jobs.size + ' words lettered')
