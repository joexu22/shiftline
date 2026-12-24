// Records the tales with Google's Gemini voices, and keeps voice-sheet.xlsx in step.
//   npm run voice            record what is missing or marked Retake, then refresh the sheet
//   npm run voice -- sheet   refresh the sheet only, recording nothing
//   npm run voice -- only ash,virgil   limit recording to these people
// It uses the signed-in Google Cloud account and bills it. Kept takes are never paid for twice.
import { readFile, writeFile, mkdir, access, rename, copyFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { homedir } from 'node:os'
import ExcelJS from 'exceljs'
import { tales, players, spoken, takeId } from '../src/tales.js'
import { cast } from '../src/campaign.js'
import { voices } from './cast.js'

const sh = promisify(execFile)
const root = new URL('..', import.meta.url).pathname
const book = root + 'voice/voice-sheet.xlsx'
const model = 'gemini-3.8-flash-tts'
const has = (f) => access(f).then(() => true, () => false)
const [mode, names] = process.argv.slice(2)
const wanted = mode === 'only' ? new Set(names.split(',')) : null

// One row for each distinct thing a person says.
const lines = new Map()
for (const [scene, tale] of Object.entries(tales))
  for (const [who, words, how] of spoken(tale.script)) {
    const id = takeId(who, words)
    if (!lines.has(id)) lines.set(id, { id, scene, title: tale.title, who, words, how })
  }

// The sheet's own columns win: direction, status and notes are the director's.
const kept = new Map()
if (await has(book)) {
  const old = new ExcelJS.Workbook()
  await old.xlsx.readFile(book)
  const sheet = old.getWorksheet('Lines')
  const head = sheet.getRow(1).values
  const col = (n) => head.indexOf(n)
  const text = (c) => String(c.value?.richText ? c.value.richText.map((r) => r.text).join('') : (c.value ?? '')).trim()
  sheet.eachRow((row, i) => {
    if (i === 1) return
    kept.set(text(row.getCell(col('Take ID'))), {
      how: text(row.getCell(col('Direction'))),
      status: text(row.getCell(col('Status'))),
      notes: text(row.getCell(col('Notes'))),
    })
  })
}
const takes = (await has(root + 'voice/takes.json')) ? JSON.parse(await readFile(root + 'voice/takes.json', 'utf8')) : {}
await mkdir(root + 'assets/voice', { recursive: true })
await mkdir(root + 'voice/raw', { recursive: true })
const queue = []
for (const l of lines.values()) {
  const row = kept.get(l.id)
  if (row?.how) l.how = row.how
  l.notes = row?.notes ?? ''
  l.status = row?.status || 'To record'
  l.file = `assets/voice/${l.id}.mp3`
  const there = (await has(root + l.file)) && takes[l.id]
  if (!there) l.status = 'To record'
  const due = !there || /^retake$/i.test(l.status) || takes[l.id].voice !== voices[l.who].voice
  if (due && mode !== 'sheet' && (!wanted || wanted.has(l.who))) queue.push(l)
}

let headers
async function connect() {
  const { quota_project_id: project } = JSON.parse(
    await readFile(homedir() + '/.config/gcloud/application_default_credentials.json', 'utf8'),
  )
  const { stdout } = await sh('gcloud', ['auth', 'application-default', 'print-access-token'])
  headers = { authorization: 'Bearer ' + stdout.trim(), 'x-goog-user-project': project, 'content-type': 'application/json' }
  return project
}
async function record(l, project) {
  const actor = voices[l.who]
  const style = `${actor.style} ${l.how} Clean close microphone sound. Speak only the scripted words.`
  const body = JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: l.words, speechMetadata: { style } }] }],
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { voice: actor.voice } } },
  })
  const url = `https://aiplatform.googleapis.com/v1/projects/${project}/locations/global/publishers/google/models/${model}:generateContent`
  let data
  for (let n = 0; ; n++) {
    const r = await fetch(url, { method: 'POST', headers, body, signal: AbortSignal.timeout(75000) }).catch((e) => ({ status: 503, why: e }))
    if (r.ok) {
      data = await r.json()
      if (data.candidates?.[0]?.content?.parts?.[0]?.inlineData) break
    }
    if (n >= 4 || (!r.ok && ![429, 500, 503].includes(r.status)))
      throw new Error(`${l.id}: ${r.status} ${r.text ? (await r.text()).replaceAll(project, 'PROJECT').slice(0, 200) : r.why}`)
    await new Promise((ok) => setTimeout(ok, 2500 * (n + 1) ** 1.5))
  }
  const raw = `${root}voice/raw/${l.id}.wav`
  if (await has(raw)) await rename(raw, raw.replace('.wav', `.old-${takes[l.id]?.take ?? 0}.wav`))
  await writeFile(raw, Buffer.from(data.candidates[0].content.parts[0].inlineData.data, 'base64'))
  // Trim the silence at both ends, match loudness, and store small.
  const edge = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.06'
  await sh('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-af', `${edge},areverse,${edge},areverse,loudnorm=I=-18:TP=-2:LRA=9`, '-ar', '24000', '-ac', '1', '-b:a', '48k', root + l.file])
  const { stdout } = await sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', root + l.file])
  const u = data.usageMetadata ?? {}
  takes[l.id] = { voice: actor.voice, seconds: +(+stdout).toFixed(2), take: (takes[l.id]?.take ?? 0) + 1, in: u.promptTokenCount ?? 0, out: u.candidatesTokenCount ?? 0 }
  l.status = 'Recorded'
}
const failed = []
if (queue.length) {
  const project = await connect()
  console.log(`Recording ${queue.length} lines…`)
  const started = queue.slice()
  await Promise.all(
    Array.from({ length: 10 }, async () => {
      for (let l; (l = queue.shift()); )
        await record(l, project).catch((e) => failed.push(e.message))
    }),
  )
  await writeFile(root + 'voice/takes.json', JSON.stringify(takes, null, 1))
  const sum = (k) => started.reduce((n, l) => n + (takes[l.id]?.[k] ?? 0), 0)
  console.log(`Done: ${started.length - failed.length} recorded, ${Math.round(sum('seconds'))}s of speech, ${sum('in')} tokens in, ${sum('out')} out`)
  if (failed.length) console.log('FAILED\n' + failed.join('\n'))
}

// ——— the sheet ———
const wb = new ExcelJS.Workbook()
const title = (id) => (cast[id] ?? players[id]).name
const statuses = ['To record', 'Recorded', 'Approved', 'Retake']
const dress = (ws, widths) => {
  ws.views = [{ state: 'frozen', ySplit: 1 }]
  ws.getRow(1).eachCell((c) => {
    c.font = { bold: true, color: { argb: 'FFFFF8EA' } }
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1C2A48' } }
  })
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w))
  ws.eachRow((r, i) => i > 1 && r.eachCell((c) => (c.alignment = { vertical: 'top', wrapText: true })))
}
const ws = wb.addWorksheet('Lines')
ws.addRow(['#', 'Chapter', 'Character', 'Line', 'Direction', 'Status', 'Notes', 'Seconds', 'Take', 'Listen', 'Take ID'])
const all = [...lines.values()]
all.forEach((l, i) => {
  const t = takes[l.id]
  const row = ws.addRow([i + 1, `${l.scene} · ${l.title}`, title(l.who), l.words, l.how, l.status, l.notes, t?.seconds ?? null, t?.take ?? null, null, l.id])
  if (t) {
    row.getCell(10).value = { text: '▶ play', hyperlink: '../' + l.file }
    row.getCell(10).font = { color: { argb: 'FFB04E20' }, underline: true }
  }
  row.getCell(6).dataValidation = { type: 'list', allowBlank: false, formulae: [`"${statuses.join(',')}"`] }
  const tint = (cast[l.who] ?? players[l.who]).color.slice(1).toUpperCase()
  row.getCell(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + tint } }
  row.getCell(3).font = { bold: true, color: { argb: 'FF1C2A48' } }
})
dress(ws, [5, 24, 15, 62, 44, 12, 30, 9, 6, 9, 20])
ws.autoFilter = { from: 'A1', to: `K${all.length + 1}` }
const paint = (text, argb) => ({ type: 'containsText', operator: 'containsText', text, style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb } } } })
ws.addConditionalFormatting({ ref: `F2:F${all.length + 1}`, rules: [paint('Approved', 'FFCDEBCB'), paint('Retake', 'FFF8C9BE'), paint('To record', 'FFFBE8B0')] })
const people = wb.addWorksheet('Cast')
people.addRow(['Character', 'Google voice', 'Age', 'How they always sound', 'Lines', 'Seconds', 'Approved', 'Left to approve'])
Object.entries(voices).forEach(([id, v], i) => {
  const r = i + 2, last = all.length + 1
  people.addRow([title(id), v.voice, v.age, v.style,
    { formula: `COUNTIF(Lines!C$2:C$${last},A${r})`, result: all.filter((l) => l.who === id).length },
    { formula: `SUMIF(Lines!C$2:C$${last},A${r},Lines!H$2:H$${last})`, result: all.filter((l) => l.who === id).reduce((n, l) => n + (takes[l.id]?.seconds ?? 0), 0) },
    { formula: `COUNTIFS(Lines!C$2:C$${last},A${r},Lines!F$2:F$${last},"Approved")`, result: all.filter((l) => l.who === id && l.status === 'Approved').length },
    { formula: `E${r}-G${r}`, result: all.filter((l) => l.who === id && l.status !== 'Approved').length }])
})
dress(people, [18, 16, 11, 70, 8, 10, 11, 15])
people.getColumn(6).numFmt = '0'
const how = wb.addWorksheet('How to use')
;[['How this sheet works'],
  ['Listen to a line with its play link, then set Status to Approved or Retake.'],
  ['For a retake, change the Direction if you want it played differently. Save and close the sheet.'],
  ['Run: npm run voice   Only lines marked Retake, or never recorded, are recorded and billed.'],
  ['Direction, Status and Notes are kept when the sheet is rebuilt. Other columns come from the game.'],
  ['To change the words, edit src/tales.js. A changed line comes back here as To record.'],
  ['To give someone a different voice, edit voice/cast.js. All their lines are recorded again.'],
  ['The last recording of every retake is kept in voice/raw as .old files.']].forEach((r) => how.addRow(r))
how.getColumn(1).width = 110
how.getRow(1).font = { bold: true, size: 14 }
if (await has(book)) await copyFile(book, root + 'voice/voice-sheet.backup.xlsx')
await wb.xlsx.writeFile(book)
console.log(`Sheet: ${all.length} lines, ${all.filter((l) => takes[l.id]).length} recorded, ${all.filter((l) => l.status === 'Approved').length} approved`)
if (failed.length) process.exitCode = 1
