// Character themes, made with Google Lyria 3 Pro. Bills the signed-in Google Cloud account per song.
//   npm run themes            make any theme that is missing
//   npm run themes -- ash io  make new takes of these. The old take is kept in music/takes.
import { readFile, writeFile, mkdir, access, readdir } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { homedir } from 'node:os'
const sh = promisify(execFile)
const root = new URL('..', import.meta.url).pathname
const shared =
  'Instrumental character theme for a Japanese role-playing game. One simple, memorable melody, stated within the first five seconds and repeated with small variations. One continuous take, steady, no sudden cuts. About 1 minute 45 seconds, ending the way it began so it can loop. Purely instrumental, no human sounds.'
export const themes = {
  opening: ['The First Step', '8-bit chiptune video game title theme with a real solo cello on top. The backing is pure NES sound chip: buzzy pulse-wave square arpeggios bubbling from the first second, triangle-wave bass, white-noise drums. Over it a real bowed cello sings a simple heroic, homesick melody. In the second half the square-wave lead takes the cello melody while the cello plays harmony. 112 BPM, 4/4, D minor. Retro 1988 console adventure, bleeps and bow. Chiptune is as loud as the cello. No orchestra, no piano, no guitar, no violin.'],
  ash: ['The Last Watch', 'Lead instrument: solo cello, low and weathered, unaccompanied at first. 66 BPM, 4/4, D minor. A slow, proud, exhausted march. Soft field drum like a distant watch, open fifths in low strings, sea air. Halfway through a second cello finally joins and carries the melody so the first can rest. Dignified, lonely, then quietly relieved.'],
  io: ['The Rewritten Line', 'Clarinet solo with celesta and harp. The clarinet plays the melody from the first second to the last. Slow waltz, 3/4, 92 BPM, G minor. Tender, candlelit, slightly uneasy. Only these three instruments: clarinet, celesta, harp. No violin, no strings, no guitar, no flute.'],
  cal: ['The Clean Order', 'Solo trumpet with a harmon mute, over a ticking woodblock and brushed snare. The trumpet plays the melody from the first bar to the last. 4/4, 104 BPM, C minor. Controlled, tense, military, noir. Low cellos hold long notes underneath. No violin lead, no piano, no woodwinds, no synth.'],
  vex: ['The Dry Letter', 'Fast Celtic folk fiddle reel with mandolin, bodhran and upright bass. The fiddle leads throughout at one constant tempo. 6/8 jig, 126 BPM, A major. Breathless, cheerful, running downhill with a letter. One continuous performance in one style, no slow section, no piano, no orchestra.'],
  nia: ['The Second Room', 'Solo oboe over fingerpicked nylon-string guitar. The oboe plays the melody from the first bar to the last. Lullaby, 4/4, 76 BPM, F major. Gentle, generous, a little sad, slow river at night. Only two instruments: oboe and classical guitar. No violin, no strings, no accordion, no percussion.'],
  rue: ['The Locked Kitchen', 'Harpsichord solo playing a strict staccato tango, with bassoon and plucked double bass. The harpsichord plays the melody from the first bar to the last. 4/4, 112 BPM, E minor. Severe, dry, witty, baroque. No violin, no accordion, no piano, no drums.'],
  len: ['Three Openings', 'Solo felt piano nocturne, very sparse, close-miked, with long rests between phrases. The piano plays the melody alone; a single soft glass harmonica holds a few distant high notes. 58 BPM, B minor. Night, unspoken love, restraint. Only piano and glass harmonica. No violin, no strings, no guitar, no voice, no breath sounds.'],
}
const has = (f) => access(f).then(() => true, () => false)
async function make(id, headers, project) {
  const [title, brief] = themes[id]
  const url = `https://aiplatform.googleapis.com/v1beta1/projects/${project}/locations/global/interactions`
  const body = JSON.stringify({ model: 'lyria-3-pro-preview', input: [{ type: 'text', text: `“${title}”. ${brief} ${shared}` }] })
  let data
  for (let n = 0; ; n++) {
    const r = await fetch(url, { method: 'POST', headers, body, signal: AbortSignal.timeout(280000) })
    if (r.ok) { data = await r.json(); break }
    const why = (await r.text()).replaceAll(project, 'PROJECT').slice(0, 400)
    if (n >= 3 || ![429, 500, 503].includes(r.status)) throw new Error(`${id}: ${r.status} ${why}`)
    await new Promise((ok) => setTimeout(ok, 15000 * (n + 1)))
  }
  const found = []
  JSON.stringify(data, (k, v) => { if (typeof v === 'string' && v.length > 50000) found.push(v); return v })
  if (!found.length) throw new Error(`${id}: no audio. ${JSON.stringify(data).slice(0, 300)}`)
  await mkdir(root + 'music/takes', { recursive: true })
  const n = (await readdir(root + 'music/takes')).filter((f) => f.startsWith(id + '-')).length + 1
  const raw = `${root}music/takes/${id}-${n}.mp3`
  await writeFile(raw, Buffer.from(found[0], 'base64'))
  const out = `${root}assets/themes/${id}.mp3`
  await sh('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-map', '0:a', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '96k', out])
  const { stdout } = await sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out])
  console.log(id.padEnd(4), title.padEnd(20), Math.round(+stdout) + 's', 'take ' + n)
}
const asked = process.argv.slice(2)
const todo = asked.length ? asked : []
if (!asked.length) for (const id of Object.keys(themes)) if (!(await has(`${root}assets/themes/${id}.mp3`))) todo.push(id)
if (todo.length) {
  const { quota_project_id: project } = JSON.parse(await readFile(homedir() + '/.config/gcloud/application_default_credentials.json', 'utf8'))
  const { stdout } = await sh('gcloud', ['auth', 'application-default', 'print-access-token'])
  const headers = { authorization: 'Bearer ' + stdout.trim(), 'x-goog-user-project': project, 'content-type': 'application/json' }
  const done = await Promise.allSettled(todo.map((id) => make(id, headers, project)))
  for (const d of done) if (d.status === 'rejected') { console.log('FAILED', d.reason.message); process.exitCode = 1 }
}
