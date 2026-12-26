// The screens around the fight: title, map, story, party, settings and the ending.
import { roles } from './content.js'
import {
  cast,
  order,
  stops,
  epilogue,
  levels,
  fresh,
  restore,
  cleared,
  open,
  climbed,
  met,
  advance,
  field,
  defaultDeck,
  deckFor,
  keepDeck,
  setParty,
  setup,
  record,
  fighter,
  levelAt,
  xpOf,
  award,
  harvest,
  wearLoot,
  salvageLoot,
  rerollLoot,
  upgradeLoot,
  spendSpec,
  resetSpecs,
  setDepth,
  openSpecs,
  specCap,
  canAscend,
  ascend,
  depthCap,
  nextFrontier,
  lockLoot,
  bulkSalvage,
  saveLoadout,
  loadLoadout,
  nameLoadout,
  lockAffix,
  temperLoot,
  temperLootMax,
  imprintLoot,
  convertLoot,
  claimContract,
} from './campaign.js'
import { BAG, bulkSalvagePlan, BULK_RARITIES, convertCost, describeItem, DEPTHS, depthRewardTip, depthStepperHtml, RARITY, rerollPrice, rollItem, scaleEnemy, SLOTS, spareSetPiece, temperCost, upgradeCost } from './loot.js'
import { ascensionForecast, ascensionForecastHtml } from './forecast.js'
import { BOUNTIES, bountyReady, noteDummy, noteFight, rolesOf } from './bounties.js'
import { affixBadges } from './foeaffix.js'
import { TREES } from './specs.js'
import { compareLoot, deltaHtml, sheetOf } from './build.js'
import { dummyFromClimb, dummyProfileEnemy, DUMMY_PROFILES, DUMMY_TIMES } from './dummy.js'
import { LOADOUT_SLOTS } from './loadouts.js'
import { applyComp, compsHtml, snapshotComp, validComps, COMP_NAMES } from './comps.js'
import { cleanDeckName, deckEditorHtml, paradigmName } from './paradigm.js'
import { matrixHtml, partyMatrix } from './matrix.js'
import { badgesFor, itemMarks } from './identity.js'
import { settings, keep as keepSetting, toggleMute, allowSalvage } from './settings.js'
import { applyAutoSalvage, SALVAGE_FILTERS } from './farm.js'
import { unlockAudio } from './sfx.js'
import { breakdownHtml, recordRun, runsHtml, summarizeFight } from './analytics.js'
import { codexCounts, codexHtml, codexSearchBox, codexSearchHtml, codexTabs, inspectHtml } from './codex.js'
import { applyPhase2 } from './phase2.js'
import { briefingHtml, nodeBriefing } from './briefing.js'
import { claimRequest, requestsHtml } from './requests.js'
import { stashControls, stashView } from './stash.js'
import { applyOptimize, optimizeHtml, previewOptimize } from './optimize.js'
import { masteryHtml, masteryToast, noteMastery, masteryBonus } from './mastery.js'
import { templateDeck } from './paradigm.js'
import { addRune, autoSocketBest, autoSocketPreview, fuseRunes, rollRune, runeName, socketCount, socketRune, unsocketRune } from './runes.js'
import { levelUpStripHtml } from './levelup.js'
import { clearHunt, huntMatch, huntTarget, huntingPillHtml, lockHuntDrop, pinHunt } from './hunt.js'
import { badgeHtml, fuseAllReady, fuseReadyCount, hudBadges, runeMatchesFilter, runeSatchelHtml, temperPlan } from './forge.js'
import { victoryAdvance, victoryAdvanceHtml } from './advance.js'
import { applyTrialMod, cleanSeed, noteTrial, noteTrialClear, randomSeed, rollTrial, trialLogHtml, trialScore } from './trial.js'
import { typingInField } from './hotkeys.js'
import { IMPRINTS, imprintCost } from './loot.js'
import { guideHtml } from './guide.js'
import { compShootoutHtml, compShootoutRows, deltaStripHtml, dummyDelta, shootoutHtml, shootoutRows } from './compare.js'
import { saveSummary } from './summary.js'
import { gradeHtml, shardBonus, tacticalGrade } from './grade.js'
import { synergyChipsHtml } from './synergy.js'
import { filterJumps, jumpHtml } from './jump.js'
import { allocateSpecs, specPresetHtml } from './specpreset.js'
import { loadoutDelta, loadoutDeltaHtml } from './loadoutdelta.js'
import { noteSession, resetSession, sessionHtml } from './session.js'
import { lootCardHtml } from './quickloot.js'
import { SHOP, buyShop, craftUndiscoveredMythic, oddsTip, pityLine, shopCost, shopPullHtml } from './shop.js'
import { gauntletWaves, noteGauntlet, waveReward } from './gauntlet.js'
import { exportBuildCode, importBuildCode, previewBuildCode, exportSaveJson, importSaveJson, parseBuildQuery, buildShareUrl, buildTextSummary } from './codes.js'
import { victoryCue } from './sfx.js'
import { contributionHtml } from './contrib.js'
import { nextMastery, nextMasteryHtml } from './mastery.js'
import { gearPowerHtml, isUpgradeFor } from './pwr.js'
import { applySalvageDowngrades, bossBadge, noteBossClear, noteHall, peakBurst, personalBestsHtml, salvageDowngradeLabel, salvageDowngradePlan } from './records.js'
import { profileHtml } from './profile.js'
import { CAP, perks, total, vigor, force } from './growth.js'
import { letter } from './letters.js'
import { titleScene } from './title.js'
import { fit, keepFitting } from './fit.js'
import { openBattle, closeBattle, music } from './ui.js'
import { play } from './sfx.js'
import { tales, vows, chapters, takeId } from './tales.js'
import { novelHtml, perform } from './novel.js'
import { journey, readSave } from './world/world.js'
import { fresh as freshJourney } from './world/state.js'
import { maps } from './world/maps.js'
import {
  PRESETS,
  beginPlaytest,
  checkpointOf,
  climbCheckpoints,
  climbSaveKey,
  endPlaytest,
  isPlaytest,
  journeyCheckpoints,
  makeSave,
  parsePlaytestQuery,
  worldSaveKey,
  rpgSaveKey,
  writeStore,
  activeSlot,
  slotSaveKey,
  setActiveSlot,
} from './playtest.js'
import { cloneSlot, deleteSlot, firstEmptySlot, renameSlot, slotLabel } from './slots.js'
import { asClimb, fromClimb, loadCampaign, openStair, restoreRpg, RPG_KEY } from './rpg.js'

// The acted tales are still a draft. Set this to false for the original prose prologues.
const ACTED = true

const screen = document.getElementById('screen')
const art = (name) => window.SHIFTLINE_ART?.[name] ?? 'art/' + name + '.jpg'
// Io and Nia stand further back in their dark portraits.
const likeness = (id, up) =>
  `background-image:url(${art(id + (up ? '-bright' : '-dark'))});background-position:50% ${!up && (id === 'nia' || id === 'io') ? 25 : 8}%`
const clock = (n) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0')
const role = (r) => `<span class="role" style="color:${roles[r].color}" title="${roles[r].name}">${r}</span>`

let save = null
let rpg = null
let unified = false
let dummySec = 15
let dummyDepth = 0
let dummyDepthPicked = false
let dummyProfile = 'standard'
let dummySurge = false
let dummyReport = null
let stashFilter = 'all'
let runeTypeFilter = null
let stashSort = 'newest'
let upgradesOnly = false
let profileOpen = false
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
let dummyBaseline = null
let dummyShootout = null
let dummyCompShootout = null
const dummyHtml = (report) =>
  report
    ? `<div class="dummy-report"><p><b>${report.damage}</b> damage · <b>${report.dps}</b> DPS · ${report.seconds}s · Depth ${report.depth}</p>
      <p>Staggers ${report.staggers}${report.fastest != null ? ' · fastest ' + report.fastest.toFixed(2) + 's' : ''} · Heal ${report.heal} · Taken ${report.taken} · Mitigated ${report.mitigated} · Blocks ${report.blocks}</p>
      <p class="fine">${report.party.map((p) => `${p.name} ${p.damage}`).join(' · ')}</p>
      ${contributionHtml(report.party)}
      <p class="fine">${(report.affixes ?? []).map((a) => a.name).join(' · ') || 'No enemy affixes'}</p></div>`
    : '<p class="fine">Run the dummy to score this party’s current build.</p>'
try {
  save = restore(localStorage.getItem(climbSaveKey()))
} catch {}
try {
  rpg = loadCampaign(localStorage, maps, rpgSaveKey())
} catch {}
function store(next) {
  save = next
  try {
    if (unified && rpg) {
      rpg = fromClimb(rpg, next)
      localStorage.setItem(rpgSaveKey(), JSON.stringify(rpg))
    } else localStorage.setItem(climbSaveKey(), JSON.stringify(save))
  } catch {}
}
function storeRpg(next) {
  rpg = next
  try {
    localStorage.setItem(rpgSaveKey(), JSON.stringify(rpg))
  } catch {}
}
function reloadRealClimb() {
  try {
    save = restore(localStorage.getItem(climbSaveKey()))
  } catch {
    save = null
  }
  try {
    rpg = loadCampaign(localStorage, maps, rpgSaveKey())
  } catch {
    rpg = null
  }
  unified = false
}
let escape = null
let pendingDelete = 0
let acting = null
// Every screen is a string and a set of handlers keyed by data-do.
function show(name, html, on, back = null) {
  closeBattle()
  acting?.stop()
  acting = null
  screen.className = name
  screen.innerHTML = html
  screen.hidden = false
  escape = back
  document.title = 'Shiftline'
  screen.removeAttribute('style')
  screen.onclick = (ev) => {
    const el = ev.target.closest('[data-do]')
    if (!el || el.disabled) return
    if (name !== 'novel') play('ui')
    on[el.dataset.do]?.(el)
  }
  fit(screen)
  screen.scrollTop = 0
  scrollTo(0, 0)
  screen.querySelector('[data-first]')?.focus({ preventScroll: true })
}
const hum = (who = null) => music(true, false, true, who)
function fightOn(config) {
  screen.hidden = true
  escape = null
  openBattle(config)
  fit(document.querySelector('main'))
}

// The entry page asks for its music at once. Where the browser holds sound back, the
// first key or click anywhere starts it, and also counts as pressing start.
let started = false
const unlock = () => unlockAudio()
addEventListener('pointerdown', unlock, { once: true })
addEventListener('keydown', unlock, { once: true })
function title(slotError = '') {
  unified = false
  const place = save && (save.done ? 'Finished' : stops[save.at[0]]?.name)
  const walked = rpg ?? readSave()
  hum('opening')
  show(
    'title' + (started ? '' : ' boot'),
    `<canvas role="img" aria-label="Seven people at the foot of a mountain stair"></canvas>
    <div class="scan"></div>
    <div class="logo"><h1>SHIFT<span>LINE</span></h1><p>The Climb Out</p></div>
    ${
      started
        ? `<div class="menu">
      ${typeof slotError === 'string' && slotError ? `<div class="save-summary" role="alert">${esc(slotError)}</div>` : ''}
      ${walked ? `<button data-do="walk" data-first>Continue<small>${walked.place === 'climb' ? 'The climb' : maps[walked.map]?.name ?? 'Journey'}</small></button>` : ''}
      <div class="save-slots">${[1, 2, 3].map((slot) => {
        const kept = loadCampaign(localStorage, maps, slotSaveKey(slot))
        const summary = kept ? saveSummary(kept, (id) => cast[id]?.name ?? id) : null
        const line = summary ? `${summary.party.join(', ') || 'No party'} · Depth ${summary.depth} · ★${summary.stars} · Mythics ${summary.mythics}${summary.sovereign ? ' · Sovereign' : ''}` : 'Empty Slot'
        const del = pendingDelete === slot ? 'Confirm Delete' : 'Delete'
        return `<div class="save-slot"><button data-do="slot" data-slot="${slot}" aria-pressed="${activeSlot() === slot}"><b>${esc(slotLabel(slot))}</b><small>${esc(line)}</small></button>
          <span class="slot-tools"><button data-do="slotrename" data-slot="${slot}" ${kept ? '' : 'disabled'}>Rename</button><button data-do="slotclone" data-slot="${slot}" ${kept && firstEmptySlot() ? '' : 'disabled'}>Clone</button><button data-do="slotdelete" data-slot="${slot}" ${kept ? '' : 'disabled'}>${del}</button></span></div>`
      }).join('')}</div>
      <button data-do="arrive" ${walked ? '' : 'data-first'}>New journey</button>
      <button data-do="arena">Quick climb${save ? `<small>${place}</small>` : '<small>Sandbox</small>'}</button>
      <button data-do="playtest">Playtest</button>
      <button data-do="settings">Settings</button></div>`
        : '<button class="press" data-do="press" data-first>Press start</button>'
    }`,
    {
      press: () => {
        started = true
        const jump = parsePlaytestQuery(location.search)
        if (jump) return startPlaytest(jump)
        const shared = parseBuildQuery(location.search)
        if (shared?.raw) return startBuildSandbox(shared.code)
        title()
      },
      walk: () => continueRpg(walked),
      slot: (el) => {
        pendingDelete = 0
        setActiveSlot(+el.dataset.slot)
        reloadRealClimb()
        title()
      },
      slotrename: (el) => {
        const slot = +el.dataset.slot
        const next = prompt('Rename slot', slotLabel(slot))
        if (next == null) return
        renameSlot(slot, next)
        title()
      },
      slotclone: (el) => {
        pendingDelete = 0
        const to = cloneSlot(+el.dataset.slot)
        if (!to) return title('Could not copy the save. Check available browser storage.')
        setActiveSlot(to)
        reloadRealClimb()
        title()
      },
      slotdelete: (el) => {
        const slot = +el.dataset.slot
        if (pendingDelete !== slot) {
          pendingDelete = slot
          title()
          return
        }
        pendingDelete = 0
        if (!deleteSlot(slot)) return title('Could not delete the save. Check browser storage permissions.')
        if (activeSlot() === slot) setActiveSlot(1)
        reloadRealClimb()
        title()
      },
      arrive: () => (walked ? confirmArrive() : startRpg()),
      arena: climbMenu,
      playtest: () => playtestMenu(),
      settings: () => options(title),
    },
  )
  titleScene(screen.querySelector('canvas'), save?.done)
  if (!started) screen.querySelector('.scan').onclick = () => screen.querySelector('.press').click()
}
// The walking game: towns, roads and what is under them.
let walking = null
let openSheetOnBoot = false
function stopWalk() {
  walking?.leave?.()
  walking = null
}
function travel(from) {
  stopWalk()
  closeBattle()
  acting?.stop()
  acting = null
  escape = null
  document.title = 'Shiftline'
  const sheetBoot = openSheetOnBoot
  openSheetOnBoot = false
  walking = journey({
    screen,
    save: from,
    hum,
    art,
    fightOn,
    fightOff: closeBattle,
    onTitle: title,
    onClimb: (world) => {
      enterClimb(world)
      if (farmStop != null) {
        const stop = farmStop
        farmStop = null
        map(stop)
      }
    },
    openTab: sheetBoot ? 'sheet' : null,
    farmBoss: (stop) => {
      farmStop = stop
      if (from.flags?.stair) {
        enterClimb(from)
        const at = farmStop
        farmStop = null
        if (at != null) map(at)
      }
    },
    options: (back) => options(back, null, from),
  })
}
function startRpg() {
  unified = false
  const next = freshJourney()
  storeRpg(next)
  travel(next)
}
function continueRpg(from) {
  rpg = from
  if (from.place === 'climb' && from.flags?.stair) return enterClimb(from)
  travel(from)
}
function enterClimb(world) {
  stopWalk()
  rpg = openStair(world)
  storeRpg(rpg)
  unified = true
  save = asClimb(rpg)
  map()
}
function leaveClimbToTown() {
  if (!unified || !rpg) return map()
  rpg = fromClimb(rpg, save)
  rpg.place = 'world'
  rpg.map = 'town'
  rpg.at = [19, 5]
  rpg.face = 'down'
  storeRpg(rpg)
  unified = false
  travel(rpg)
}
let playtestPick = { mode: 'climb', id: 'climb:gate', preset: 'baseline', level: 1, depth: 0, difficulty: 'standard', party: ['ash', 'io', 'cal'] }
function playtestBar(showBar) {
  let bar = document.getElementById('playtest-bar')
  if (!bar) {
    bar = document.createElement('div')
    bar.id = 'playtest-bar'
    bar.innerHTML = '<b>PLAYTEST</b><button type="button" data-play="jump">Jump</button><button type="button" data-play="exit">Exit</button>'
    document.body.append(bar)
    bar.onclick = (ev) => {
      const act = ev.target.closest('[data-play]')?.dataset.play
      if (act === 'jump') playtestMenu()
      if (act === 'exit') leavePlaytest()
    }
  }
  bar.hidden = !showBar
}
function leavePlaytest() {
  stopWalk()
  endPlaytest()
  playtestBar(false)
  reloadRealClimb()
  title()
}
function startBuildSandbox(code) {
  stopWalk()
  beginPlaytest()
  playtestBar(true)
  const point = checkpointOf('journey:endgame')
  const made = makeSave(point, { preset: 'mythic', level: 20, depth: 0, ascend: 1 })
  const result = importBuildCode(made, code, {
    playtest: true,
    levelOf: (who) => 20,
    stacksOf: (who) => made.ascend?.[who] ?? 0,
  })
  if (result.ok && Array.isArray(made.party) && result.preview?.party?.length === 3) made.party = result.preview.party.filter((id) => order.includes(id)).slice(0, 3)
  writeStore(localStorage, rpgSaveKey(), JSON.stringify(made))
  openSheetOnBoot = true
  return travel(made)
}
function startPlaytest(opts) {
  const point = checkpointOf(opts.id)
  if (!point) return playtestMenu()
  playtestPick = { mode: point.mode, id: point.id, preset: opts.preset ?? 'baseline', level: opts.level ?? point.level, depth: opts.depth ?? 0, difficulty: opts.difficulty ?? 'standard', ascend: opts.ascend ?? 0, party: opts.party ?? PRESETS[opts.preset]?.party ?? playtestPick.party }
  stopWalk()
  beginPlaytest()
  playtestBar(true)
  const made = makeSave(point, playtestPick)
  if (point.mode === 'journey') {
    writeStore(localStorage, rpgSaveKey(), JSON.stringify(made))
    return travel(made)
  }
  unified = false
  store(made)
  if (point.gauntlet || point.ember) {
    made.party = playtestPick.party?.length === 3 ? playtestPick.party : ['ash', 'io', 'cal']
    made.playtestAll = true
    store(made)
    if (point.ember) {
      gauntletTab = 'trial'
      trialSeed = 'EMBER-42'
    }
    return gauntletLobby(() => map(0))
  }
  if (point.trial || point.sovereign) return fight(point.s, point.n, field(made, point.s, point.n).ids)
  enter(point.s, point.n)
}
function playtestMenu(next = {}) {
  stopWalk()
  playtestPick = { ...playtestPick, ...next }
  const points = playtestPick.mode === 'climb' ? climbCheckpoints() : journeyCheckpoints()
  if (!points.some((p) => p.id === playtestPick.id)) playtestPick.id = points[0].id
  const point = checkpointOf(playtestPick.id)
  if (next.level == null && next.id) playtestPick.level = point.level
  show(
    'plain bit playtest',
    `<div class="sheet playtest-sheet"><h2>Playtest</h2>
    <p>Jump to a segment with a ready party. Real saves stay untouched.</p>
    <div class="row"><button data-do="mode" data-mode="climb" aria-pressed="${playtestPick.mode === 'climb'}">Battle climb</button><button data-do="mode" data-mode="journey" aria-pressed="${playtestPick.mode === 'journey'}">New journey</button></div>
    <div class="playtest-list">${points.map((p) => `<button data-do="pick" data-id="${p.id}" class="${p.id === playtestPick.id ? 'on' : ''}"><small>${p.group}</small><b>${p.label}</b></button>`).join('')}</div>
    <div class="playtest-opts">
      <label>Party level <input data-k="level" type="number" min="1" max="20" value="${playtestPick.level}"></label>
      <label>Depth <select data-k="depth">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((d) => `<option value="${d}" ${d === playtestPick.depth ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
      <label>Ascension <input data-k="ascend" type="number" min="0" max="5" value="${playtestPick.ascend ?? 0}"></label>
      <label>Difficulty <select data-k="difficulty">${['gentle', 'standard', 'harsh'].map((d) => `<option value="${d}" ${d === playtestPick.difficulty ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
    </div>
    <p class="fine">${depthRewardTip(playtestPick.depth)}</p>
    <div class="playtest-party">${order.map((id) => `<button data-do="party" data-id="${id}" aria-pressed="${(playtestPick.party ?? []).includes(id)}">${cast[id].name}</button>`).join('')}</div>
    <p class="fine">Pick up to three. Playtest can field any of the seven.</p>
    <div class="row">${Object.entries(PRESETS).map(([k, v]) => `<button data-do="preset" data-preset="${k}" aria-pressed="${playtestPick.preset === k}"><b>${v.name}</b><small>${v.tip}</small></button>`).join('')}</div>
    <div class="row"><button data-do="back">Back</button><button class="main" data-do="jump" data-first>Jump in</button></div></div>`,
    {
      mode: (el) => playtestMenu({ mode: el.dataset.mode, id: null }),
      pick: (el) => {
        const point = checkpointOf(el.dataset.id)
        playtestMenu({
          id: el.dataset.id,
          level: point?.level ?? playtestPick.level,
          depth: point?.depth ?? playtestPick.depth,
          preset: point?.preset ?? playtestPick.preset,
          ascend: point?.ascend ?? playtestPick.ascend,
          party: PRESETS[point?.preset]?.party ?? playtestPick.party,
        })
      },
      preset: (el) => {
        const preset = el.dataset.preset
        playtestMenu({
          preset,
          depth: PRESETS[preset]?.depth ?? playtestPick.depth,
          ascend: PRESETS[preset]?.ascend ?? playtestPick.ascend,
          party: PRESETS[preset]?.party ?? playtestPick.party,
        })
      },
      party: (el) => {
        const id = el.dataset.id
        const cur = [...(playtestPick.party ?? [])]
        const next = cur.includes(id) ? cur.filter((x) => x !== id) : cur.length < 3 ? [...cur, id] : cur
        playtestMenu({ party: next.length ? next : cur })
      },
      jump: () => {
        const level = +screen.querySelector('[data-k="level"]').value
        const depth = +screen.querySelector('[data-k="depth"]').value
        const difficulty = screen.querySelector('[data-k="difficulty"]').value
        const ascend = +screen.querySelector('[data-k="ascend"]').value
        startPlaytest({ ...playtestPick, level, depth, difficulty, ascend, party: playtestPick.party })
      },
      back: () => (isPlaytest() ? leavePlaytest() : title()),
    },
    () => (isPlaytest() ? leavePlaytest() : title()),
  )
}
function confirmArrive() {
  show(
    'plain bit',
    `<div class="sheet"><h2>Start over?</h2>
    <p>This slot’s journey and climb progress will be erased. The other slots and Quick climb stay as they are.</p>
    <div class="row"><button data-do="no" data-first>Keep my journey</button><button class="warn" data-do="yes">Erase and start over</button></div></div>`,
    { no: title, yes: startRpg },
    title,
  )
}
// The first version of the game: fights in order, with the tales between them.
function climbMenu() {
  show(
    'plain bit',
    `<div class="sheet"><h2>Quick climb</h2>
    <p>A combat sandbox of the seven terraces. The main RPG journey is separate and keeps its own save.</p>
    <div class="row">${save ? '<button class="main" data-do="go" data-first>Continue</button>' : ''}<button data-do="new" ${save ? '' : 'data-first'}>New climb</button><button data-do="trial">Warden trial</button><button data-do="back">Back</button></div></div>`,
    { go: () => map(), new: () => (save ? confirmNew() : begin()), trial, back: title },
    title,
  )
}
function confirmNew() {
  show(
    'plain bit',
    `<div class="sheet"><h2>Start over?</h2>
    <p>Your current climb, best times and edited formations will be erased.</p>
    <div class="row"><button data-do="no" data-first>Keep my climb</button><button class="warn" data-do="yes">Erase and start over</button></div></div>`,
    { no: title, yes: begin },
    title,
  )
}
function begin() {
  store({ ...fresh(), level: save?.level ?? 'standard' })
  if (ACTED) return act('opening', () => fight(0, 0), map)
  hum()
  read(
    {
      title: 'Seven who fell',
      kicker: 'Shiftline',
      image: 'cast-dark',
      wide: true,
      pages: [
        'Seven people did the thing they were proudest of. Each of them had a good word for it. Each time, someone died of it.',
        'There is a mountain with a stair. Every terrace keeps one of them, and asks for the one thing that person would not do.',
        'Ash is already at the bottom step, in the place Ash always stands: in front, alone.',
      ],
      last: 'Take the first step',
    },
    () => fight(0, 0),
    map,
  )
}
function trial() {
  fightOn({
    kind: 'trial',
    title: 'Warden trial',
    scene: 'city',
    back: 'Back to the title',
    onLeave: title,
  })
}

let looking = null
function map(at = save.done ? stops.findIndex((stop) => stop.key === 'warden') : save.at[0]) {
  looking = at
  const t = stops[at]
  hum(t.who ?? (at ? null : 'opening'))
  const isUp = t.who ? climbed(save, t.who) : cleared(save, at, t.nodes.length - 1)
  const known = met(save)
  const face = (s, i) => {
    const up = s.who && climbed(save, s.who)
    const seen = s.who && (known.includes(s.who) || open(save, i, 0))
    return s.who
      ? `<span class="face ${seen ? '' : 'unmet'}" style="${likeness(s.who, up)}"></span>`
      : `<span class="face sign">${i ? '⚙' : '⌂'}</span>`
  }
  const column = stops
    .map((s, i) => {
      const can = open(save, i, 0),
        done = cleared(save, i, s.nodes.length - 1)
      return `<button data-do="stop" data-at="${i}" class="stop ${done ? 'done' : ''} ${i === at ? 'on' : ''}" ${can ? '' : 'disabled'} aria-current="${i === at}">
        ${face(s, i)}<span><b>${s.name}</b><small>${can ? s.place : 'Shut'}</small>${bossBadge(save, s.key)}</span><em>${done ? '✓' : can ? '●' : ''}</em></button>`
    })
    .reverse()
    .join('')
  const icons = { story: '❧', fight: '⚔', boss: '♛', gate: '⚔' }
  const kinds = { story: 'Prologue', fight: 'Fight', boss: 'Boss', gate: 'Lessons' }
  let first = false
  const nodes = t.nodes
    .map((n, i) => {
      const can = open(save, at, i),
        done = cleared(save, at, i),
        best = save.best[at + '.' + i]
      const next = can && !done && !first
      if (next) first = true
      return `<button data-do="node" data-n="${i}" class="node ${next ? 'next' : ''}" ${next ? 'data-first' : ''} ${can ? '' : 'disabled'}>
        <i>${icons[n.type]}</i><span><small>${kinds[n.type]}</small><b>${can ? n.title : '· · ·'}</b></span>
        <em>${best ? clock(best) : done ? '✓' : next ? 'Next' : ''}</em>${n.type === 'boss' || stops[at]?.key === 'sovereign' ? bossBadge(save, stops[at].key) : ''}${n.enemy && (save.depth ?? 0) >= 2 ? `<span class="affixes">${affixBadges(scaleEnemy({ ...n.enemy, level: levelAt(at, i) }, save.depth))}</span>` : ''}</button>${n.enemy && can ? `<button data-do="inspect" data-n="${i}">Inspect</button>` : ''}`
    })
    .join('')
  const road = t.nodes.at(-1).enemy?.road
  const picture = t.who
    ? art(t.who + (isUp ? '-bright' : '-dark'))
    : art(at && save.done ? 'cast-bright' : 'cast-dark')
  show(
    'map',
    `${masteryBanner}<header><h1><i></i>SHIFT<span>LINE</span></h1><p>${met(save).length} of 7 met · ${order.filter((id) => climbed(save, id)).length} climbed</p>
      <nav class="map-nav" aria-label="Climb tools">
      <div class="map-primary"><button data-do="party">Party${badgeHtml(hudBadges(save, { party: save.party, openSpecs, canAscend }).specs + hudBadges(save, { party: save.party, openSpecs, canAscend }).fuse)}</button><button data-do="gauntlet">Gauntlet</button>${unified ? '<button data-do="town">Saltfoot</button>' : ''}</div>
      <div class="map-tools"><button type="button" data-jump-open>Jump</button><button data-do="codex">Codex</button><button data-do="runs">Runs</button><button data-do="bounties">Bounties${badgeHtml(hudBadges(save, { party: save.party, openSpecs, canAscend }).bounties)}</button><button data-do="mastery">Mastery</button><button data-do="relics">Relics</button><button data-do="guide">Guide</button></div>
      <div class="map-system"><button data-do="mute">${settings.mute ? 'Unmute' : 'Mute'} · ${settings.sound}</button><button data-do="settings">Settings</button><button data-do="title">Title</button></div>
      </nav></header>
    ${nextMasteryHtml(save)}
    ${huntingPillHtml(save)}
    <div class="choices map-depth"><button data-do="frontier">Next Frontier</button>${DEPTHS.map((d) => `<button data-do="depth" data-depth="${d}" aria-pressed="${(save.depth ?? 0) === d}" ${d > depthCap(save) && !isPlaytest() ? 'disabled' : ''}>Depth ${d}</button>`).join('')}</div>
    <p class="fine">${depthRewardTip(save.depth ?? 0)}</p>
    <div class="columns"><nav aria-label="The climb">${column}</nav>
    <section class="${isUp ? 'up' : ''}">
      <img src="${picture}" alt="${t.who ? cast[t.who].name : 'The seven'}" class="${t.who ? '' : 'broad'}">
      <div class="about"><small class="kicker">${at && t.who ? 'Terrace ' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][at - 1] + ' · ' + t.virtue : t.place}</small>
      <h2>${t.name}</h2><p>${t.line}</p>
      ${briefingHtml(nodeBriefing(at, save.at?.[0] === at ? save.at[1] : Math.max(0, stops[at].nodes.findIndex((node) => node.enemy || node.type === 'boss')), save.depth ?? 0))}
      ${depthStepperHtml(save.depth ?? 0, isPlaytest() ? 10 : depthCap(save))}
      ${road ? `<p class="roadline"><b>${isUp ? 'The road taken' : 'The road out'}</b> ${road.text}.</p>` : ''}
      <div class="nodes">${nodes}</div>
      ${ACTED && t.who && save.told[t.who] ? `<div class="again"><small>Watch again</small><button data-do="tale" data-id="${t.who}2">The Shade</button>${isUp ? `<button data-do="tale" data-id="${t.who}3">The Return</button>` : ''}</div>` : ''}
      ${save.sovereignClear ? '<p class="fine">Sovereign Clear</p>' : ''}
      ${save.done && stops[at]?.key === 'warden' ? '<button data-do="end">See the ending again</button>' : ''}</div>
    </section></div>`,
    {
      stop: (el) => map(+el.dataset.at),
      inspect: (el) => {
        const n = +el.dataset.n
        const node = stops[at].nodes[n]
        const depth = save.depth ?? 0
        const enemy = applyPhase2(scaleEnemy({ ...node.enemy, level: levelAt(at, n), max: Math.round(node.enemy.max * force(levelAt(at, n))) }, depth), depth, { boss: node.type === 'boss', sovereign: stops[at].key === 'sovereign' })
        show('party', `<header><h2></h2><button data-do="back">Back</button></header><div class="sheet bounty-sheet"><h2>Inspect</h2>${briefingHtml(nodeBriefing(at, n, depth))}${inspectHtml(enemy, depth)}</div>`, { back: () => map(at) }, () => map(at))
      },
      node: (el) => enter(at, +el.dataset.n),
      tale: (el) => act(el.dataset.id, () => map(at), () => map(at)),
      settings: () => options(() => map(at)),
      party: () => party(() => map(at)),
      mastery: () => masteryPanel(() => map(at)),
      guide: () => guidePanel(() => map(at)),
      bounties: () => bounties(() => map(at)),
      codex: () => codex(() => map(at)),
      runs: () => runs(() => map(at)),
      relics: () => relics(() => map(at)),
      gauntlet: () => gauntletLobby(() => map(at)),
      mute: () => {
        toggleMute()
        map(at)
      },
      town: () => leaveClimbToTown(),
      depth: (el) => {
        store(setDepth(save, +el.dataset.depth, { force: isPlaytest() }))
        map(at)
      },
      huntjump: () => {
        const target = huntTarget(save.pinnedHunt)
        if (target && target.stop >= 0) map(target.stop)
      },
      huntclear: () => {
        store(clearHunt(save))
        map(at)
      },
      frontier: () => map(nextFrontier(save)),
      depthstep: (el) => {
        const cap = isPlaytest() ? 10 : depthCap(save)
        const next = Math.max(0, Math.min(cap, (save.depth ?? 0) + Number(el.dataset.dir)))
        store(setDepth(save, next, { force: isPlaytest() }))
        map(at)
      },
      title,
      end: ending,
    },
    title,
  )
  if (!first) screen.querySelector('.stop.on')?.focus({ preventScroll: true })
}
// How far into the current level someone is, from 0 to 1.
const part = (xp, level) =>
  level >= CAP ? 1 : (xp - total(level)) / (total(level + 1) - total(level))
let buildDraft = ''
let buildNote = ''
let gauntletRun = null
let trialRun = null
let trialSeed = 'EMBER-42'
let gauntletTab = 'gauntlet'
function gauntletLobby(back) {
  const records = save.gauntletRecords ?? { bestWave: 0, highestDepth: -1, fastestClear: null }
  const depth = save.depth ?? 0
  const trial = rollTrial(trialSeed)
  show(
    'party',
    `<header><h2></h2><button data-do="back">Back</button></header>
    <div class="sheet bounty-sheet"><div class="choices"><button data-do="gauntlettab" data-tab="gauntlet" aria-pressed="${gauntletTab === 'gauntlet'}">Gauntlet</button><button data-do="gauntlettab" data-tab="trial" aria-pressed="${gauntletTab === 'trial'}">Seeded Trial</button></div>
    ${
      gauntletTab === 'trial'
        ? `<h2>Seeded Trial</h2>
    <p>Three bosses from seed <b>${trial.seed}</b>. ${trial.name}: ${trial.tip}</p>
    <p class="fine">${trial.bosses.map((boss) => boss.title).join(' · ')}</p>
    <p class="fine">Best trial score ${save.trialBest ?? 0}</p>
    <p><input data-trial-seed value="${trial.seed}" maxlength="16" aria-label="Trial seed"> <button data-do="rolltrial">Random Seed</button></p>
    <button class="main" data-do="starttrial">Start trial</button>
    ${trialLogHtml(save)}`
        : `<h2>Gauntlet</h2>
    <p>Eight bosses, back to back, at Depth ${depth}. Rewards rise each wave.</p>
    <p class="fine">Best wave ${records.bestWave} · Highest depth ${records.highestDepth < 0 ? 'none' : records.highestDepth} · Fastest clear ${records.fastestClear == null ? 'none' : records.fastestClear + 's'}</p>
    <div class="choices">${DEPTHS.map((d) => `<button data-do="depth" data-depth="${d}" aria-pressed="${depth === d}" ${d > depthCap(save) && !isPlaytest() ? 'disabled' : ''}>Depth ${d}</button>`).join('')}</div>
    <button class="main" data-do="startgauntlet">Start gauntlet</button>`
    }</div>`,
    {
      back,
      gauntlettab: (el) => {
        gauntletTab = el.dataset.tab
        gauntletLobby(back)
      },
      rolltrial: () => {
        trialSeed = randomSeed()
        gauntletLobby(back)
      },
      starttrial: () => {
        const input = screen.querySelector('[data-trial-seed]')
        trialSeed = cleanSeed(input?.value ?? trialSeed)
        const rolled = rollTrial(trialSeed)
        trialRun = { wave: 0, seed: rolled.seed, mod: rolled.mod, bosses: rolled.bosses, time: 0, staggers: 0, back }
        trialFight()
      },
      depth: (el) => {
        store(setDepth(save, +el.dataset.depth, { force: isPlaytest() }))
        gauntletLobby(back)
      },
      startgauntlet: () => {
        gauntletRun = { wave: 0, depth: save.depth ?? 0, time: 0, back }
        gauntletFight()
      },
    },
    back,
  )
}
function trialFight() {
  const wave = trialRun.bosses[trialRun.wave]
  const ids = gauntletIds()
  fightOn({
    kind: 'climb',
    title: `Trial ${trialRun.wave + 1} · ${wave.title}`,
    brief: rollTrial(trialRun.seed).tip,
    scene: stops[wave.s].scene,
    back: 'Leave trial',
    fixedDeck: false,
    make: () => applyTrialMod(setup(save, wave.s, wave.n, ids), trialRun.mod),
    onEdit: () => party(() => trialFight(), ids[0]),
    onLeave: () => {
      trialRun = null
      map(0)
    },
    onWin: (state) => {
      trialRun.time += state.time
      trialRun.staggers += state.stats?.staggers ?? 0
      const last = trialRun.wave + 1 >= trialRun.bosses.length
      if (!last) {
        trialRun.wave++
        return trialFight()
      }
      const score = trialScore({ seconds: trialRun.time, staggers: trialRun.staggers, waves: trialRun.bosses.length })
      const grade = tacticalGrade(state, { boss: true })
      const next = structuredClone(save)
      noteTrial(next, score)
      noteTrialClear(next, trialRun.seed, { grade: grade.grade, time: trialRun.time })
      store(next)
      const back = trialRun.back
      trialRun = null
      show(
        'party',
        `<header><h2></h2><button data-do="back">Back</button></header>
        <div class="sheet bounty-sheet"><h2>Trial clear</h2><p>Score ${score}. Best ${save.trialBest ?? 0}.</p><button class="main" data-do="back">Back</button></div>`,
        { back: () => gauntletLobby(back) },
        () => gauntletLobby(back),
      )
    },
  })
}
function gauntletIds() {
  return save.party?.length === 3 ? save.party : field(save, gauntletWaves()[0].s, gauntletWaves()[0].n).ids
}
function gauntletFight() {
  const waves = gauntletWaves()
  const wave = waves[gauntletRun.wave]
  const ids = gauntletIds()
  fightOn({
    kind: 'climb',
    title: `Gauntlet ${gauntletRun.wave + 1} · ${wave.title}`,
    brief: '',
    scene: stops[wave.s].scene,
    back: 'Leave gauntlet',
    fixedDeck: false,
    make: () => setup(save, wave.s, wave.n, ids),
    onEdit: () => party(() => gauntletFight(), ids[0]),
    onLeave: (state) => {
      if (state?.result === 'defeat' || state?.result === 'timeout') {
        const next = structuredClone(save)
        recordRun(next, summarizeFight(state, { title: wave.title, depth: gauntletRun.depth, win: false }))
        noteGauntlet(next, { wave: gauntletRun.wave, depth: gauntletRun.depth, cleared: false, seconds: gauntletRun.time })
        store(next)
        gauntletRun = null
        return defeat(() => map(0))
      }
      gauntletRun = null
      map(0)
    },
    onWin: (state) => {
      const next = structuredClone(save)
      let reward = waveReward(gauntletRun.wave + 1, gauntletRun.depth)
      next.coins = (next.coins ?? 0) + reward.coins
      const grade = tacticalGrade(state, { boss: true })
      const bonus = shardBonus(reward.shards, grade.grade)
      reward = { ...reward, shards: reward.shards + bonus, grade }
      next.shards = (next.shards ?? 0) + reward.shards
      next.setTokens = (next.setTokens ?? 0) + reward.token
      let drop = null
      if ((next.loot?.length ?? 0) < BAG && Math.random() < reward.mythic) {
        const seq = next.lootSeq ?? 1
        next.lootSeq = seq + 1
        drop = rollItem({ seed: seq * 23 + gauntletRun.wave, id: `loot-${seq}`, rarity: 'mythic', ilvl: 6 + gauntletRun.wave, depth: gauntletRun.depth, boss: true })
        next.loot = [...(next.loot ?? []), drop]
      }
      gauntletRun.time += state.time
      recordRun(next, { ...summarizeFight(state, { title: wave.title, depth: gauntletRun.depth, win: true }), grade: grade.grade })
      const rune = rollRune({ seed: (next.lootSeq ?? 1) * 13 + gauntletRun.wave + gauntletRun.depth, depth: gauntletRun.depth, boss: true })
      addRune(next, rune)
      const last = gauntletRun.wave + 1 >= waves.length
      noteGauntlet(next, { wave: gauntletRun.wave + 1, depth: gauntletRun.depth, cleared: last, seconds: gauntletRun.time })
      const unlocked = noteMastery(next, { win: true, depth: gauntletRun.depth, staggers: state.stats?.staggers ?? 0, boss: true, ids: save.party })
      if (unlocked.length) masteryBanner = masteryToast(unlocked)
      store(next)
      play(victoryCue(grade.grade))
      gauntletWave(reward, drop, last)
    },
  })
}
function gauntletWave(reward, drop, last) {
  show(
    'party',
    `<header><h2></h2><button data-do="cash">Cash out</button></header>
    <div class="sheet bounty-sheet"><h2>${last ? 'Gauntlet clear' : 'Wave clear'}</h2>
    <p>+${reward.coins} coins · +${reward.shards} shards${reward.token ? ' · +1 set token' : ''}${drop ? ` · ${drop.name}` : ''}</p>
    ${gradeHtml(reward.grade)}
    ${breakdownHtml(save.runs?.[0])}
    <div class="choices">
      <button data-do="deck">Paradigm deck</button>
      ${last ? '' : '<button class="main" data-do="next">Next wave</button>'}
      <button data-do="cash">Cash out</button>
    </div></div>`,
    {
      deck: () => party(() => gauntletWave(reward, drop, last)),
      next: () => {
        gauntletRun.wave++
        gauntletFight()
      },
      cash: () => {
        gauntletRun = null
        map(0)
      },
    },
    () => {
      gauntletRun = null
      map(0)
    },
  )
}
let masteryBanner = ''
function masteryPanel(back) {
  show(
    'party',
    `<header><h2></h2><button data-do="back">Back</button></header>
    <div class="sheet bounty-sheet"><h2>Mastery</h2>${personalBestsHtml(save)}${masteryHtml(save)}</div>`,
    { back },
    back,
  )
}
let codexTab = 'uniques'
let codexDepth = 0
let codexQuery = ''
let optimizeGoal = 'power'
let optimizePreview = null
let relicNote = ''
let relicPull = null
function shopPullCard() {
  const item = relicPull ? save.loot.find((piece) => piece.id === relicPull) : null
  return item ? shopPullHtml(save, item, fighter, (id) => cast[id].name) : ''
}
function codex(back) {
  show(
    'party',
    `<header><h2></h2><button data-do="back">Back</button></header>
    <div class="sheet bounty-sheet"><h2>Codex</h2>
    ${personalBestsHtml(save)}
    ${codexSearchBox(codexQuery)}
    <div class="choices">${codexTabs(codexTab, codexQuery ? codexCounts(save, codexQuery, codexDepth) : null)}</div>
    ${codexSearchHtml(save, codexTab, codexDepth, codexQuery)}</div>`,
    {
      back,
      codextab: (el) => {
        codexTab = el.dataset.tab
        codex(back)
      },
      codexdepth: (el) => {
        codexDepth = +el.dataset.depth
        codex(back)
      },
      targetfarm: (el) => map(+el.dataset.stop),
      pinhunt: (el) => {
        store(pinHunt(save, el.dataset.kind, el.dataset.id))
        codex(back)
      },
    },
    back,
  )
  const box = screen.querySelector('[data-codex-search]')
  if (box) {
    box.focus()
    box.setSelectionRange(box.value.length, box.value.length)
    box.oninput = () => {
      codexQuery = box.value
      codex(back)
    }
  }
}
function runs(back) {
  show(
    'party',
    `<header><h2></h2><button data-do="back">Back</button></header>
    <div class="sheet bounty-sheet"><h2>Recent runs</h2>${sessionHtml()}${runsHtml(save.runs)}</div>`,
    { back, resetsession: () => { resetSession(); runs(back) } },
    back,
  )
}
function relics(back) {
  const depth = save.depth ?? 0
  const terrace = save.at?.[0] ?? 0
  const ware = (key) => {
    const cost = shopCost(key, { depth, terrace })
    const poor = (save.coins ?? 0) < cost
    return `<button data-do="buyrelic" data-ware="${key}" ${poor ? 'disabled' : ''}>${SHOP[key].name} · ${cost} coins</button>`
  }
  show(
    'party',
    `<header><h2></h2><button data-do="back">Back</button></header>
    <div class="sheet bounty-sheet"><h2>Relic shop</h2>
    <p>${save.coins ?? 0} coins · ${save.shards ?? 0} shards · ${save.setTokens ?? 0} set tokens. Depth ${depth}, terrace ${terrace}.</p>
    <p class="fine">Mystery relic odds: ${oddsTip(depth)}</p>
    <p class="fine">${pityLine(save)}</p>
    <div class="choices">${ware('pouch')}${ware('token')}${ware('runepouch')}${ware('weapon')}${ware('armor')}${ware('relic')}</div>
    <button data-do="craftmythic" ${(save.shards ?? 0) < 16 || (save.setTokens ?? 0) < 1 ? 'disabled' : ''}>Forge Undiscovered Mythic · 16 shards + 1 set token</button>
    ${relicNote ? `<p class="fine">${relicNote}</p>` : ''}
    ${shopPullCard()}</div>`,
    {
      back,
      craftmythic: () => {
        const next = structuredClone(save)
        const made = craftUndiscoveredMythic(next, { seed: (save.lootSeq ?? 1) * 23 + (save.shards ?? 0) })
        if (made.ok && made.item) {
          const locked = lockHuntDrop(next, made.item)
          Object.assign(next, locked.save)
          made.item = locked.item
          relicPull = made.item.id
        }
        relicNote = made.ok ? made.text + (made.item ? itemMarks(made.item).html : '') + (made.item && huntMatch(next, made.item) ? ' · HUNT TARGET FOUND' : '') : made.reason
        if (made.ok) store(next)
        relics(back)
      },
      buyrelic: (el) => {
        const next = structuredClone(save)
        const bought = buyShop(next, el.dataset.ware, { depth, terrace, seed: (save.lootSeq ?? 1) * 19 + (save.coins ?? 0) })
        if (bought.ok && bought.item) {
          const locked = lockHuntDrop(next, bought.item)
          Object.assign(next, locked.save)
          bought.item = locked.item
          relicPull = bought.item.id
        } else if (bought.ok) {
          relicPull = null
        }
        relicNote = bought.ok ? bought.text + (bought.item ? itemMarks(bought.item).html : '') + (bought.item && huntMatch(next, bought.item) ? ' · HUNT TARGET FOUND' : '') : bought.reason
        if (bought.ok) store(next)
        relics(back)
      },
      shopequip: (el) => {
        const item = save.loot.find((piece) => piece.id === el.dataset.item)
        if (item && el.dataset.who) store(wearLoot(save, el.dataset.who, item.slot, item.id))
        relics(back)
      },
      shoplock: (el) => {
        store(lockLoot(save, el.dataset.item))
        relics(back)
      },
      shopsalvage: (el) => {
        const item = save.loot.find((piece) => piece.id === el.dataset.item)
        if (!allowSalvage(item)) return
        const next = salvageLoot(save, el.dataset.item)
        if (next !== save) {
          store(next)
          if (relicPull === el.dataset.item) relicPull = null
        }
        relics(back)
      },
    },
    back,
  )
}
function rematchRow({ victory = false } = {}) {
  if (!lastFight) return ''
  const advance = victory ? victoryAdvanceHtml(save, { playtest: isPlaytest() }) : ''
  return `<div class="row rematch-row"><button data-do="again">Fight Again</button><button data-do="adjust">Adjust Build</button>${advance}</div>`
}
function defeat(back) {
  show(
    'party',
    `<header><h2></h2><button data-do="back">Back</button></header>
    <div class="sheet bounty-sheet"><h2>Defeat</h2>${breakdownHtml(save.runs?.[0])}${rematchRow()}</div>`,
    {
      back,
      again: () => lastFight && fight(lastFight.s, lastFight.n, lastFight.ids),
      adjust: () => lastFight && party(() => fight(lastFight.s, lastFight.n, lastFight.ids), lastFight.ids?.[0]),
    },
    back,
  )
  const box = screen.querySelector('[data-codex-search]')
  if (box) {
    box.focus()
    box.setSelectionRange(box.value.length, box.value.length)
    box.oninput = () => {
      codexQuery = box.value
      codex(back)
    }
  }
}
function bounties(back) {
  show(
    'party',
    `<header><h2></h2><button data-do="back">Back</button></header>
    <div class="sheet bounty-sheet">
    <h2>Bounties</h2>
    <p class="fine">${save.coins ?? 0} coins · ${save.shards ?? 0} shards · ${save.setTokens ?? 0} set tokens. Contracts repeat after you claim them.</p>
    ${requestsHtml(save)}
    ${BOUNTIES.map((bounty) => {
      const have = save.bounties?.progress?.[bounty.id] ?? 0
      const ready = bountyReady(save, bounty.id)
      const pay = [bounty.reward.shards ? bounty.reward.shards + ' shards' : '', bounty.reward.coins ? bounty.reward.coins + ' coins' : '', bounty.reward.token ? bounty.reward.token + ' set token' : '', bounty.reward.drop ? 'a ' + bounty.reward.drop + ' drop' : ''].filter(Boolean).join(' · ')
      return `<div class="loot-slot"><b>${bounty.name}</b> ${bounty.tip} ${have}/${bounty.need}. Reward: ${pay}.
        <button data-do="claim" data-bounty="${bounty.id}" ${ready ? '' : 'disabled'}>${ready ? 'Claim' : 'In progress'}</button></div>`
    }).join('')}
    </div>`,
    {
      back,
      claimrequest: (el) => {
        const next = structuredClone(save)
        if (claimRequest(next, el.dataset.request)) store(next)
        bounties(back)
      },
      claim: (el) => {
        const before = save
        store(claimContract(save, el.dataset.bounty, (save.lootSeq ?? 1) * 13 + (save.coins ?? 0)))
        if (save !== before) noteSession({ bounties: 1 })
        bounties(back)
      },
    },
    back,
  )
}
// Everyone met so far, one page each.
function party(back, id = met(save)[0]) {
  if (!dummyReport && !dummyDepthPicked) dummyDepth = save.depth ?? dummyDepth
  const keep = screen.querySelector('.pages section')?.scrollTop ?? 0
  const known = met(save),
    p = fighter(save, id),
    up = climbed(save, id),
    t = stops.find((x) => x.who === id),
    xp = xpOf(save, id),
    top = p.level >= CAP
  const hp = (n) => Math.round(cast[id].max * vigor(n)),
    power = (n) => Math.round(cast[id].attack * force(n) * 100)
  const stat = (name, now, next, share) => `<div class="stat"><span>${name}</span><b>${now.toLocaleString('en-US')}</b>
    <em>${top || next === now ? '' : '→ ' + next.toLocaleString('en-US')}</em><i><u style="width:${share * 100}%"></u></i></div>`
  const jobs = [p.home, p.second, p.third].map((r) => {
    const f = p.fit[r] ?? 0.75,
      n = Math.round((f - 1) * 100)
    return `<li>${role(r)}<b>${roles[r].name}</b><em class="${n < 0 ? 'low' : ''}">${n > 0 ? '+' + n + '%' : n < 0 ? '−' + -n + '%' : 'Learned'}</em></li>`
  })
  const names = { home: roles[p.home].name, second: roles[p.second].name, third: roles[p.third].name }
  const steps = [
    ...perks.map((k) => [p.level >= k.level, 'Lv ' + k.level, k.name, k.tip(names)]),
    [up, t.name, 'The fourth slot', `Climb ${t.name} and ${p.name} acts four times a turn.`],
  ]
  show(
    'party',
    `<header><h2>${letter('The Party')}</h2>${lastFight && back ? '<button data-do="again">Fight Again</button>' : ''}<button data-do="back">Back</button></header>
    <div class="pages"><nav aria-label="Party">${order
      .map((k) => {
        const seen = known.includes(k)
        return `<button data-do="who" data-id="${k}" class="${k === id ? 'on' : ''}" ${seen ? '' : 'disabled'} ${k === id ? 'data-first aria-current="true"' : ''}>
        <span class="face ${seen ? '' : 'unmet'}" style="${likeness(k, climbed(save, k))}"></span><b>${seen ? cast[k].name : '· · ·'}</b>${seen ? badgesFor(save, k, cast).html : ''}      <small>${seen ? (save.party.includes(k) ? 'In party' : 'Bench') + ' · Lv ' + fighter(save, k).level : ''}</small></button>`
      })
      .join('')}</nav>
    <figure><img src="${art(id + (up ? '-bright' : '-dark'))}" alt="${p.name}"><figcaption><small>${up ? t.virtue : t.name}</small>${p.name}</figcaption></figure>
    <section>${known.includes(id) && met(save).length >= 3 ? `<p class="fine">${save.party.includes(id) ? `<button data-do="bench" data-id="${id}">Bench ${cast[id].name}</button>` : `<button data-do="field" data-id="${id}">Field ${cast[id].name}</button>`}</p>` : ''}<div class="rank"><strong>${p.level}</strong><div><small class="kicker">Level</small>
      <div class="xp"><u style="width:${part(xp, p.level) * 100}%"></u></div>
      <small>${top ? 'As high as the stair goes' : total(p.level + 1) - xp + ' to level ' + (p.level + 1)}</small></div></div>
      ${stat('HP', p.max, Math.round(cast[id].max * vigor(p.level + 1)), p.max / (1480 * vigor(CAP) * 1.4))}
      ${stat('Power', Math.round(p.attack * 100), Math.round(cast[id].attack * force(p.level + 1) * 100), p.attack / (1.18 * force(CAP) * 1.4))}
      ${stat('Speed', Math.round(p.charge * 100), Math.round(p.charge * 100), p.charge / 1.22)}
      <div class="stat slots"><span>ATB</span><b>${p.slots}</b><em></em><i>${'<u></u>'.repeat(p.slots)}${p.slots < 4 ? '<u class="shut"></u>' : ''}</i></div>
      <h3>Roles</h3><ul>${jobs.join('')}</ul>
      <h3>Growth</h3><ol>${steps.map(([got, when, name, tip]) => `<li class="${got ? 'got' : ''}"><em>${got ? '✓' : when}</em><span><b>${name}</b>${tip}</span></li>`).join('')}</ol>
      ${climbBuild(id)}
    </section></div>`,
    {
      back,
      again: () => lastFight && fight(lastFight.s, lastFight.n, lastFight.ids),
      stashfilter: (el) => {
        stashFilter = el.dataset.filter
        party(back, id)
      },
      stashsort: (el) => {
        stashSort = el.dataset.sort
        party(back, id)
      },
      upgradesonly: () => {
        upgradesOnly = !upgradesOnly
        party(back, id)
      },
      profile: () => {
        profileOpen = !profileOpen
        party(back, id)
      },
      who: (el) => party(back, el.dataset.id),
      field: (el) => {
        const id = el.dataset.id
        if (save.party.includes(id) || !met(save).includes(id) || met(save).length < 3) return party(back, id)
        const next = [...save.party]
        next[next.length - 1] = id
        store(setParty(save, next))
        party(back, id)
      },
      bench: (el) => {
        const id = el.dataset.id
        const spare = met(save).find((who) => !save.party.includes(who))
        if (!spare || !save.party.includes(id)) return party(back, id)
        store(setParty(save, save.party.map((who) => (who === id ? spare : who))))
        party(back, spare)
      },
      spec: (el) => {
        store(spendSpec(save, id, el.dataset.node))
        party(back, id)
      },
      respec: () => {
        store(resetSpecs(save, id))
        party(back, id)
      },
      specpreset: (el) => {
        const next = structuredClone(save)
        next.specs = { ...(next.specs ?? {}), [id]: allocateSpecs(id, fighter(save, id).level, save.ascend?.[id] ?? 0, el.dataset.preset) }
        store(next)
        party(back, id)
      },
      wearloot: (el) => {
        store(wearLoot(save, id, el.dataset.slot, el.dataset.item || null))
        optimizePreview = null
        party(back, id)
      },
      optimize: (el) => {
        optimizeGoal = el.dataset.goal || optimizeGoal
        optimizePreview = previewOptimize(save, id, optimizeGoal, fighter)
        party(back, id)
      },
      applyoptimize: () => {
        if (optimizePreview) store(applyOptimize(save, id, optimizePreview.pick))
        optimizePreview = null
        party(back, id)
      },
      reroll: (el) => {
        store(rerollLoot(save, el.dataset.item, (save.lootSeq ?? 1) * 17 + (save.coins ?? 0)))
        play('clink')
        party(back, id)
      },
      upgrade: (el) => {
        store(upgradeLoot(save, el.dataset.item, (save.lootSeq ?? 1) * 31 + (save.shards ?? 0)))
        party(back, id)
      },
      salvage: (el) => {
        const item = save.loot.find((piece) => piece.id === el.dataset.item)
        if (!allowSalvage(item)) return
        store(salvageLoot(save, el.dataset.item))
        party(back, id)
      },
      autosalvage: (el) => {
        keepSetting('autoSalvage', el.dataset.filter)
        party(back, id)
      },
      lock: (el) => {
        store(lockLoot(save, el.dataset.item))
        party(back, id)
      },
      lockaffix: (el) => {
        store(lockAffix(save, el.dataset.item, +el.dataset.affix))
        party(back, id)
      },
      socket: (el) => {
        const next = structuredClone(save)
        if (socketRune(next, el.dataset.item, +el.dataset.slot, el.dataset.rune)) store(next)
        party(back, id)
      },
      autosocket: () => {
        const next = structuredClone(save)
        if (autoSocketBest(next, id)) store(next)
        party(back, id)
      },
      unsocket: (el) => {
        const next = structuredClone(save)
        if (unsocketRune(next, el.dataset.item, +el.dataset.slot)) store(next)
        party(back, id)
      },
      fuse: (el) => {
        const next = structuredClone(save)
        if (fuseRunes(next, el.dataset.rune)) store(next)
        party(back, id)
      },
      fuseall: () => {
        const next = structuredClone(save)
        if (fuseAllReady(next)) store(next)
        party(back, id)
      },
      runefilter: (el) => {
        const key = el.dataset.runeType
        runeTypeFilter = runeTypeFilter === key ? null : key
        party(back, id)
      },
      imprint: (el) => {
        store(imprintLoot(save, el.dataset.item, el.dataset.imprint))
        party(back, id)
      },
      tempermax: (el) => {
        store(temperLootMax(save, el.dataset.item))
        play('clink')
        party(back, id)
      },
      temper: (el) => {
        store(temperLoot(save, el.dataset.item))
        const unlocked = noteMastery(save, {})
        if (unlocked.length) masteryBanner = masteryToast(unlocked)
        store(save)
        play('clink')
        party(back, id)
      },
      convert: (el) => {
        store(convertLoot(save, el.dataset.item, el.dataset.slot))
        party(back, id)
      },
      bulk: (el) => {
        store(bulkSalvage(save, el.dataset.rarity))
        party(back, id)
      },
      salvagedown: () => {
        const plan = salvageDowngradePlan(save, fighter)
        if (!plan.count) return
        if (settings.confirmSalvage && plan.items.some((item) => item.rarity === 'rare') && !confirm(`Salvage ${plan.items.filter((item) => item.rarity === 'rare').length} Rare downgrade(s)?`)) return
        store(applySalvageDowngrades(save, fighter))
        party(back, id)
      },
      saveloadout: (el) => {
        const name = prompt('Name this loadout', save.loadouts?.[id]?.[+el.dataset.slot]?.name || cast[id].name + ' build')
        if (name == null) return
        store(saveLoadout(save, id, +el.dataset.slot, name))
        party(back, id)
      },
      loadloadout: (el) => {
        store(loadLoadout(save, id, +el.dataset.slot))
        dummyReport = null
        party(back, id)
      },
      savecomp: (el) => {
        const slot = +el.dataset.slot
        const comps = validComps(save.comps)
        const name = prompt('Name this party comp', comps[slot]?.name || COMP_NAMES[slot])
        if (name == null) return
        comps[slot] = snapshotComp(save, name)
        store({ ...save, comps })
        party(back, id)
      },
      loadcomp: (el) => {
        const next = structuredClone(save)
        const pack = validComps(next.comps)[+el.dataset.slot]
        if (applyComp(next, pack, { known: met(next), levelOf: (who) => fighter(next, who).level, people: order })) store(next)
        dummyReport = null
        party(back, next.party.includes(id) ? id : next.party[0])
      },
      namecomp: (el) => {
        const slot = +el.dataset.slot
        const comps = validComps(save.comps)
        if (!comps[slot]) return
        const name = prompt('Rename party comp', comps[slot].name)
        if (name == null) return
        comps[slot] = { ...comps[slot], name: name.trim().slice(0, 24) || comps[slot].name }
        store({ ...save, comps })
        party(back, id)
      },
      nameloadout: (el) => {
        const pack = save.loadouts?.[id]?.[+el.dataset.slot]
        const name = prompt('Rename loadout', pack?.name || '')
        if (name == null) return
        store(nameLoadout(save, id, +el.dataset.slot, name))
        party(back, id)
      },
      codex: () => codex(() => party(back, id)),
      exportbuild: () => {
        buildDraft = exportBuildCode(save)
        navigator.clipboard?.writeText(buildDraft)?.catch?.(() => {})
        buildNote = 'SL1 code ready to copy.'
        party(back, id)
      },
      copybuildurl: () => {
        buildDraft = exportBuildCode(save)
        const link = buildShareUrl(buildDraft, location.href)
        navigator.clipboard?.writeText(link)?.catch?.(() => {})
        buildNote = 'Build URL ready to copy.'
        party(back, id)
      },
      copysummary: () => {
        buildDraft = buildTextSummary(save, fighter, dummyReport, (who) => cast[who].name)
        navigator.clipboard?.writeText(buildDraft)?.catch?.(() => {})
        buildNote = 'Build summary ready to copy.'
        party(back, id)
      },
      previewbuild: () => {
        buildDraft = screen.querySelector('[data-build-code]')?.value ?? buildDraft
        const preview = previewBuildCode(buildDraft.trim())
        buildNote = preview ? `Party ${preview.party.join(', ')} · ${preview.specs} specs · ${preview.loot} items · ${preview.decks} decks.` : 'That build code is not valid.'
        party(back, id)
      },
      importbuild: () => {
        buildDraft = screen.querySelector('[data-build-code]')?.value ?? buildDraft
        const next = structuredClone(save)
        const result = importBuildCode(next, buildDraft.trim(), {
          playtest: isPlaytest(),
          levelOf: (who) => fighter(next, who).level,
          stacksOf: (who) => next.ascend?.[who] ?? 0,
        })
        buildNote = result.ok ? 'Build imported.' : result.reason
        if (result.ok) store(next)
        party(back, id)
      },
      dummytime: (el) => {
        dummySec = +el.dataset.sec
        party(back, id)
      },
      dummydepth: (el) => {
        dummyDepth = +el.dataset.depth
        dummyDepthPicked = true
        party(back, id)
      },
      pinbaseline: () => {
        if (dummyReport) dummyBaseline = dummyReport
        party(back, id)
      },
      shootout: () => {
        dummyCompShootout = null
        dummyShootout = shootoutRows(save, {
          seconds: dummySec,
          depth: dummyDepth,
          run: (next, opts) => dummyFromClimb(next, { ...opts, useSurge: dummySurge, profile: dummyProfile }),
          applySlot: (next, who, slot) => loadLoadout(next, who, slot),
        })
        party(back, id)
      },
      compshootout: () => {
        dummyShootout = null
        dummyCompShootout = compShootoutRows(save, {
          seconds: dummySec,
          depth: dummyDepth,
          run: (next, opts) => dummyFromClimb(next, { ...opts, useSurge: dummySurge, profile: dummyProfile }),
          applyComp: (next, pack) => applyComp(next, pack, { known: met(next), levelOf: (who) => fighter(next, who).level, people: order }),
        })
        party(back, id)
      },
      dummysurge: () => {
        dummySurge = !dummySurge
        party(back, id)
      },
      dummyprofile: (el) => {
        dummyProfile = DUMMY_PROFILES.some(([key]) => key === el.dataset.profile) ? el.dataset.profile : 'standard'
        dummyReport = null
        party(back, id)
      },
      dummyrun: () => {
        dummyReport = dummyFromClimb(save, { seconds: dummySec, depth: dummyDepth, useSurge: dummySurge, profile: dummyProfile })
        dummyShootout = null
        dummyCompShootout = null
        const unlocked = noteMastery(save, { dummyDps: dummyReport.dps ?? 0 })
        save = noteHall(save, { dummyDps: dummyReport.dps ?? 0 })
        if (unlocked.length) masteryBanner = masteryToast(unlocked)
        store(save)
        store(noteDummy(structuredClone(save)))
        party(back, id)
      },
      depth: (el) => {
        store(setDepth(save, +el.dataset.depth, { force: isPlaytest() }))
        party(back, id)
      },
      ascend: () => {
        store(ascend(save, id))
        const unlocked = noteMastery(save, {})
        if (unlocked.length) masteryBanner = masteryToast(unlocked)
        store(save)
        party(back, id)
      },
      mastery: () => masteryPanel(() => party(back, id)),
      decktemplate: (el) => {
        const deck = templateDeck(save.party, (who) => fighter(save, who).level, el.dataset.template)
        store(keepDeck(save, save.party, deck))
        party(back, id)
      },
      deckstart: (el) => {
        store({ ...save, deckStart: { ...(save.deckStart ?? {}), [save.party.join('-')]: +el.dataset.start } })
        party(back, id)
      },
      autoname: (el) => {
        const deck = deckFor(save, save.party)
        const row = +el.dataset.row
        deck[row] = { ...deck[row], name: paradigmName(deck[row].roles), custom: false }
        store(keepDeck(save, save.party, deck))
        party(back, id)
      },
      deckdefaults: () => {
        store(keepDeck({ ...save, deckStart: { ...(save.deckStart ?? {}), [save.party.join('-')]: 0 } }, save.party, defaultDeck(save.party)))
        party(back, id)
      },
    },
    back,
  )
  screen.querySelectorAll('[data-deck-role]').forEach((el) => {
    el.onchange = () => {
      const deck = deckFor(save, save.party)
      const row = +el.dataset.row
      deck[row].roles[+el.dataset.col] = el.value
      if (!deck[row].custom) deck[row].name = paradigmName(deck[row].roles)
      store(keepDeck(save, save.party, deck))
      party(back, id)
    }
  })
  screen.querySelectorAll('[data-deck-name]').forEach((el) => {
    el.onchange = () => {
      const deck = deckFor(save, save.party)
      const row = +el.dataset.row
      deck[row] = { ...deck[row], name: cleanDeckName(el.value, deck[row].name), custom: true }
      store(keepDeck(save, save.party, deck))
      party(back, id)
    }
  })
  const section = screen.querySelector('.pages section')
  if (section) section.scrollTop = keep
}
function runeForgeHtml(save, item) {
  const slots = socketCount(item)
  if (!slots) return ''
  const runes = item.runes ?? Array.from({ length: slots }, () => null)
  const bag = Object.entries(save.runes ?? {}).filter(([id, n]) => n > 0 && runeMatchesFilter(id, runeTypeFilter))
  return `<div class="fine">Runes ${runes.map((id, slot) => id ? `<button data-do="unsocket" data-item="${item.id}" data-slot="${slot}">Unsocket ${runeName(id)}</button>` : `<span>Empty ${slot + 1}</span> ${bag.map(([rune]) => `<button data-do="socket" data-item="${item.id}" data-slot="${slot}" data-rune="${rune}">Socket ${runeName(rune)}</button>`).join('')}`).join(' · ')}</div>`
}
function fuseHtml(save) {
  const ready = fuseReadyCount(save)
  const each = Object.entries(save.runes ?? {}).filter(([id, n]) => n >= 3 && runeMatchesFilter(id, runeTypeFilter)).map(([id]) => `<button data-do="fuse" data-rune="${id}">Fuse 3 ${runeName(id)}</button>`).join('')
  return `${each}${ready ? `<button data-do="fuseall">Fuse All Ready · ${ready}</button>` : ''}`
}
function guidePanel(back) {
  show('party', `<header><h2></h2><button data-do="back">Back</button></header><div class="sheet bounty-sheet">${guideHtml()}</div>`, { back }, back)
}
function climbBuild(id) {
  const p = fighter(save, id)
  const sheet = sheetOf(p)
  const tree = TREES[id]
  const taken = save.specs?.[id] ?? []
  const left = openSpecs(save, id)
  const pct = (n) => Math.round(n * 100) + '%'
  const nodes = tree.nodes
    .map((n) => {
      const on = taken.includes(n.id)
      const ready = on || (n.req.every((r) => taken.includes(r)) && left >= n.cost)
      return `<button data-do="spec" data-node="${n.id}" class="${on ? 'on' : ''}" ${ready ? '' : 'disabled'}><b>${n.name}</b><small>${n.tip}</small></button>`
    })
    .join('')
  const worn = save.wornLoot?.[id] ?? {}
  const lootRows = Object.entries(SLOTS)
    .map(([slot, name]) => {
      const item = (save.loot ?? []).find((x) => x.id === worn[slot])
      const spare = stashView((save.loot ?? []).filter((x) => x.slot === slot && x.id !== worn[slot]), stashFilter, stashSort, upgradesOnly ? (x) => isUpgradeFor(save, id, x, fighter) : null)
      return `<div class="loot-slot"><b>${name}</b> ${item ? (item.locked ? '★ ' : '') + item.name + ' · ' + RARITY[item.rarity].name : 'Nothing'}
        ${spare
          .map(
            (x) =>
              `<button data-do="wearloot" data-slot="${slot}" data-item="${x.id}">${gearPowerHtml(save, id, x, fighter)}${x.locked ? '★ ' : ''}${x.name}${(() => {
                const wearer = order.find((who) => Object.values(save.wornLoot?.[who] ?? {}).includes(x.id))
                return wearer ? ` · worn by ${cast[wearer].name}` : ''
              })()}${deltaHtml(compareLoot(save, id, slot, x.id, fighter))}</button>`,
          )
          .join('')}
        ${item ? `<button data-do="wearloot" data-slot="${slot}">Take off</button>` : ''}</div>`
    })
    .join('')
  const forge = stashView(save.loot ?? [], stashFilter, stashSort, upgradesOnly ? (x) => isUpgradeFor(save, id, x, fighter) : null)
    .map((item) => {
      const reroll = rerollPrice(item)
      const up = upgradeCost(item)
      const temper = temperCost(item)
      const convert = convertCost(item)
      const worn = Object.values(save.wornLoot ?? {}).some((w) => Object.values(w ?? {}).includes(item.id))
      const convertible = !worn && ((save.setTokens ?? 0) >= 1 || !!spareSetPiece(save, item))
      return `<div class="loot-slot ${itemMarks(item).className}">${gearPowerHtml(save, id, item, fighter)}${itemMarks(item).html}<b style="color:${RARITY[item.rarity].color}">${item.locked ? '★ ' : ''}${item.name}${(item.temper | 0) ? ' +' + item.temper : ''}</b> ${RARITY[item.rarity].name} ${SLOTS[item.slot]} · i${item.ilvl} · ${describeItem(item)}
        ${deltaHtml(compareLoot(save, id, item.slot, item.id, fighter))}
        <button data-do="lock" data-item="${item.id}">${item.locked ? 'Unlock' : 'Lock'}</button>
        ${item.affixes.map((_, i) => `<button data-do="lockaffix" data-item="${item.id}" data-affix="${i}">${item.affixLock === i ? 'Unlock affix ' : 'Lock affix '}${i + 1}</button>`).join('')}
        <button data-do="reroll" data-item="${item.id}">${Number.isInteger(item.affixLock) ? 'Reroll unlocked' : 'Reroll'} ${reroll.coins}c${reroll.shards ? ' +' + reroll.shards + 's' : ''}</button>
        <button data-do="upgrade" data-item="${item.id}">Upgrade ${up.coins}c</button>
        <button data-do="temper" data-item="${item.id}" ${(item.temper | 0) >= 5 ? 'disabled' : ''}>Temper +${(item.temper | 0) + 1} · ${temper.shards}s</button>
        ${(() => { const plan = temperPlan(item, save.shards ?? 0); return plan.steps ? `<button data-do="tempermax" data-item="${item.id}">Temper Max · +${plan.to} · ${plan.cost}s</button>` : '' })()}
        ${(item.temper | 0) >= 5 ? Object.entries(IMPRINTS).map(([key, imprint]) => `<button data-do="imprint" data-item="${item.id}" data-imprint="${key}">${item.imprint === key ? 'Imprinted ' : 'Imprint '}${imprint.name} · ${imprintCost().coins}c + ${imprintCost().shards}s</button>`).join('') : ''}
        ${item.set ? Object.keys(SLOTS).filter((slot) => slot !== item.slot).map((slot) => `<button data-do="convert" data-item="${item.id}" data-slot="${slot}" ${convertible ? '' : 'disabled'}>To ${SLOTS[slot]} · ${(save.setTokens ?? 0) >= 1 ? '1 token' : convert.coins + 'c +' + convert.shards + 's'}${convertible ? '' : ' · needs spare or token'}</button>`).join('') : ''}
        <button data-do="salvage" data-item="${item.id}" ${item.locked || worn ? 'disabled' : ''}>Salvage</button>
        ${runeForgeHtml(save, item)}</div>`
    })
    .join('')
  const bulk = BULK_RARITIES.map((rarity) => {
    const plan = bulkSalvagePlan(save, rarity)
    return `<button data-do="bulk" data-rarity="${rarity}" ${plan.count ? '' : 'disabled'}>Salvage ${RARITY[rarity].name} · ${plan.count} · +${plan.shards} shards</button>`
  }).join('')
  const loadouts = Array.from({ length: LOADOUT_SLOTS }, (_, i) => {
    const pack = save.loadouts?.[id]?.[i]
    const delta = pack ? loadoutDeltaHtml(loadoutDelta(save, id, i, fighter, { level: fighter(save, id).level, stacks: save.ascend?.[id] ?? 0, people: order })) : ''
    return `<div class="loot-slot"><b>${pack ? esc(pack.name) : 'Empty slot ' + (i + 1)}</b>
      ${delta}
      <button data-do="saveloadout" data-slot="${i}">Save</button>
      ${pack ? `<button data-do="loadloadout" data-slot="${i}">Load</button><button data-do="nameloadout" data-slot="${i}">Rename</button>` : ''}</div>`
  }).join('')
  return `<h3>Build sheet</h3>
    ${profileHtml(save, id, profileOpen)}
    ${synergyChipsHtml(save, id)}
    <p class="fine">HP ${sheet.hp} · ATK ${sheet.atk.toFixed(3)}× · ATB ${sheet.chargePerSec.toFixed(3)}/s · Chain ${pct(sheet.chain)} · Hold +${sheet.hold.toFixed(2)}s · Stagger +${sheet.stagger.toFixed(1)}s · Regen ${sheet.regen}/s · ${sheet.calm ? 'Jam immune' : 'Can be Jammed'}${sheet.overheal ? ' · Overheal builds chain' : ''}</p>
    <p class="fine">${Object.entries(sheet.fit).map(([r, v]) => `${r} ${pct(v)}`).join(' · ')}</p>
    <p class="fine">${sheet.traits.length ? sheet.traits.join(' · ') : 'No spec traits yet.'} · ${save.coins ?? 0} coins · ${save.shards ?? 0} shards</p>
    <p class="fine">Mastery ${save.mastery?.unlocked?.length ?? 0} · <button data-do="mastery">Open Mastery</button></p>
    <p class="fine">${sheet.sets.length ? 'Sets: ' + sheet.sets.join(' · ') : 'No set bonuses.'} · ${sheet.resonance.length ? 'Resonance: ' + sheet.resonance.join(' · ') : 'No ember resonance.'} · Ascension ${sheet.ascend ?? 0}</p>
    ${ascensionForecastHtml(ascensionForecast(save, id, fighter))}
    ${canAscend(save, id) ? '<button data-do="ascend">Ascend</button>' : ''}
    <h3>Loadouts</h3>${loadouts}
    <h3>Build code</h3>
    <p class="fine"><button data-do="exportbuild">Copy SL1 Code</button> <button data-do="copybuildurl">Copy Build URL</button> <button data-do="copysummary">Copy Summary</button> <button data-do="previewbuild">Preview import</button> <button data-do="importbuild">Import build code</button></p>
    <textarea data-build-code rows="3" aria-label="Build code">${buildDraft}</textarea>
    ${buildNote ? `<p class="fine">${buildNote}</p>` : ''}
    <h3>Recent runs</h3>
    ${runsHtml(save.runs)}
    <p class="fine"><button data-do="codex">Open Codex</button></p>
    ${compsHtml(save)}
    <h3>Party matrix</h3>
    ${matrixHtml(partyMatrix(save, save.party, fighter, deckFor(save, save.party)), save, fighter)}
    <h3>Paradigm deck</h3>
    ${deckEditorHtml(save, save.party, deckFor(save, save.party), { nameOf: (who) => cast[who].name, levelOf: (who) => fighter(save, who).level, roleColor: (role) => roles[role].color })}
    <h3>Target Dummy</h3>
    <p class="fine">Deterministic headless fight. Same combat ticks and bot as the tests.</p>
    <div class="choices">${DUMMY_TIMES.map((n) => `<button data-do="dummytime" data-sec="${n}" aria-pressed="${dummySec === n}">${n}s</button>`).join('')}</div>
    <div class="choices">${DUMMY_PROFILES.map(([key, label]) => `<button data-do="dummyprofile" data-profile="${key}" aria-pressed="${dummyProfile === key}">${label}</button>`).join('')}</div>
    <div class="choices">${DEPTHS.map((d) => `<button data-do="dummydepth" data-depth="${d}" aria-pressed="${dummyDepth === d}">Depth ${d}</button>`).join('')}</div>
    <button data-do="dummysurge" aria-pressed="${dummySurge}">Use Surge · ${dummySurge ? 'On' : 'Off'}</button>
    <button data-do="dummyrun">Run dummy · ${dummySec}s · ${DUMMY_PROFILES.find(([key]) => key === dummyProfile)?.[1] ?? 'Standard Dummy'}</button>
    <button data-do="pinbaseline" ${dummyReport ? '' : 'disabled'}>Pin Baseline (A)</button>
    <button data-do="shootout">Compare Saved Loadouts</button>
    <button data-do="compshootout">Compare Party Comps</button>
    ${dummyHtml(dummyReport)}
    ${dummyBaseline && dummyReport ? deltaStripHtml(dummyDelta(dummyBaseline, dummyReport)) : ''}
    ${dummyCompShootout ? compShootoutHtml(dummyCompShootout) : shootoutHtml(dummyShootout)}
    <p class="fine">${affixBadges(dummyProfileEnemy(dummyProfile, dummyDepth)) || 'No dummy affixes at this Depth.'}</p>
    <h3>Depth</h3>
    <div class="choices">${DEPTHS.map((d) => `<button data-do="depth" data-depth="${d}" aria-pressed="${(save.depth ?? 0) === d}" ${d > depthCap(save) && !isPlaytest() ? 'disabled' : ''}>Depth ${d}</button>`).join('')}</div>
    <p class="fine">${depthRewardTip(save.depth ?? 0)}</p>
    <h3>Specs · ${left} of ${specCap(save, id)} left · ${tree.virtue} / ${tree.sin}</h3>
    ${specPresetHtml()}
    <div class="spec-grid">${nodes}</div>
    <button data-do="respec">Respec</button>
    <h3>Rolled gear</h3>${stashControls(stashFilter, stashSort, upgradesOnly)}<button data-do="salvagedown">${salvageDowngradeLabel(salvageDowngradePlan(save, fighter))}</button>${lootRows || '<p class="fine">Win fights to find rolled gear.</p>'}
    ${optimizeHtml(optimizePreview, deltaHtml)}
    <h3>Forge</h3>
    ${stashControls(stashFilter, stashSort, upgradesOnly)}
    <div class="choices">${bulk}<button data-do="salvagedown" ${salvageDowngradePlan(save, fighter).count ? '' : 'disabled'}>${salvageDowngradeLabel(salvageDowngradePlan(save, fighter))}</button></div>
    ${runeSatchelHtml(save, runeTypeFilter)}
    <p class="fine">${Object.entries(save.runes ?? {}).filter(([id]) => runeMatchesFilter(id, runeTypeFilter)).map(([id, n]) => `${runeName(id)} ×${n}`).join(' · ') || 'No loose Runes.'} ${fuseHtml(save)} <button data-do="autosocket">${autoSocketPreview(save, id)}</button></p>
    <h3>Auto-salvage</h3>
    <div class="choices">${SALVAGE_FILTERS.map((filter) => `<button data-do="autosalvage" data-filter="${filter}" aria-pressed="${settings.autoSalvage === filter}">${filter === 'off' ? 'Off' : filter === 'common' ? 'Common' : filter === 'uncommon' ? 'Common–Uncommon' : 'Up to Rare'}</button>`).join('')}</div>
    <p class="fine">Mythics, set pieces, and S-grade rolls are never auto-salvaged.</p>
    ${forge || '<p class="fine">The forge is empty.</p>'}`
}
// What a win was worth. Bars fill, then the climb goes on.
function spoils(gains, opened, done, haul = null) {
  const rose = gains.filter((g) => g.to > g.from)
  const news = (g) =>
    [
      ...perks.filter((k) => g.from < k.level && g.to >= k.level).map((k) => k.name),
      ...(opened === g.id ? ['Fourth slot'] : []),
    ].join(' · ')
  show(
    'spoils',
    `<div class="sheet"><h2>${letter(opened ? 'A new slot opens' : rose.length ? 'Level up!' : 'Victory')}</h2>
    ${levelUpStripHtml(gains, (id) => cast[id].name, (id) => save.ascend?.[id] ?? 0)}
    ${gains
      .map((g) => {
        const start = g.to > g.from ? 0 : part(g.before, g.from)
        return `<div class="gain ${g.to > g.from ? 'rose' : ''}"><span class="face" style="${likeness(g.id, climbed(save, g.id))}"></span>
        <b>${cast[g.id].name}<small>${g.fought ? '' : 'watched'}</small></b><div class="xp"><u style="--from:${start * 100}%;width:${part(g.after, g.to) * 100}%"></u></div>
        <em>+${g.after - g.before}</em><strong>Lv ${g.to}</strong>${news(g) ? `<p>${news(g)}</p>` : ''}</div>`
      })
      .join('')}
    ${gains.some((g) => !g.fought) ? `<p class="fine">Bench XP · ${gains.filter((g) => !g.fought).map((g) => `${cast[g.id].name} +${g.after - g.before}`).join(' · ')}</p>` : ''}
    ${haul ? `<p class="fine">+${haul.coins} coins${haul.shardBonus ? ` · +${haul.shardBonus} grade shards` : ''}${haul.rune ? ` · ${runeName(haul.rune)}` : ''}${haul.salvaged ? ` · ${haul.salvaged.text}` : ''}</p>${lootCardHtml(save, haul.loot, fighter, (who) => cast[who].name)}` : ''}
    ${gradeHtml(haul?.grade)}
    ${breakdownHtml(save.runs?.[0])}
    ${rematchRow({ victory: true })}
    <div class="row"><button data-do="party">Party</button><button class="main" data-do="next" data-first>Continue</button></div></div>`,
    { next: done, party: () => party(() => spoils(gains, opened, done, haul)),
      again: () => lastFight && fight(lastFight.s, lastFight.n, lastFight.ids),
      adjust: () => lastFight && party(() => fight(lastFight.s, lastFight.n, lastFight.ids), lastFight.ids?.[0]),
      quickadvance: () => {
        const plan = victoryAdvance(save, { playtest: isPlaytest() })
        if (!plan) return
        if (plan.kind === 'terrace') return enter(plan.s, plan.n)
        store(setDepth(save, plan.depth, { force: isPlaytest() }))
        if (lastFight) fight(lastFight.s, lastFight.n, lastFight.ids)
      },
      victoryequip: (el) => {
        const item = save.loot.find((piece) => piece.id === el.dataset.item)
        if (item && el.dataset.who) store(wearLoot(save, el.dataset.who, item.slot, item.id))
        if (haul?.loot?.id === el.dataset.item) haul.loot = save.loot.find((piece) => piece.id === el.dataset.item) ?? haul.loot
        spoils(gains, opened, done, haul)
      },
      victorylock: (el) => {
        store(lockLoot(save, el.dataset.item))
        if (haul?.loot?.id === el.dataset.item) haul.loot = save.loot.find((item) => item.id === el.dataset.item) ?? haul.loot
        spoils(gains, opened, done, haul)
      },
      victorysalvage: (el) => {
        const item = save.loot.find((piece) => piece.id === el.dataset.item)
        if (!allowSalvage(item)) return
        const before = save.shards ?? 0
        const next = salvageLoot(save, el.dataset.item)
        if (next !== save) {
          store(next)
          if (haul) {
            haul.loot = null
            haul.salvaged = { text: `Salvaged for +${Math.max(0, (next.shards ?? 0) - before)} shards` }
          }
        }
        spoils(gains, opened, done, haul)
      },
    },
    done,
  )
  play(victoryCue(haul?.grade?.grade))
}
function enter(s, n) {
  const node = stops[s].nodes[n]
  if (node.type === 'story') return prologue(s, n)
  // The shade waits in front of the boss, once.
  const who = stops[s].who
  if (ACTED && node.type === 'boss' && who && !save.told[who])
    return act(
      who + '2',
      () => {
        store({ ...save, told: { ...save.told, [who]: true } })
        prepare(s, n)
      },
      () => map(s),
    )
  if (node.type === 'gate' || field(save, s, n).ids.length === 1) return fight(s, n)
  prepare(s, n)
}
// Act one tale, then carry on. Leaving early goes back without counting it as told.
function act(id, done, back) {
  const tale = tales[id],
    number = +id.at(-1)
  hum(tale.who ?? (id === 'summit' ? null : 'opening'))
  const kicker = number ? `${cast[tale.who].name} · ${chapters[number - 1]}` : tale.kicker
  show(
    'novel',
    novelHtml(tale, kicker),
    { next: () => acting.next(), skip: () => acting.skip() },
    back,
  )
  acting = perform(screen, tale, {
    art,
    bright: number === 3 || id === 'finale' || id === 'summit',
    voiced: id === 'opening',
    duck: music.duck,
    onVow: (vow) => store({ ...save, vows: { ...save.vows, [tale.who]: vow } }),
    onEnd: done,
  })
}
function read(book, done, back) {
  let page = 0
  const turn = () => {
    const last = page === book.pages.length - 1
    show(
      'story' + (book.wide ? ' wide' : ''),
      `<img src="${art(book.image)}" alt=""><article><small class="kicker">${book.kicker}</small><h2>${book.title}</h2>
      <p>${book.pages[page]}</p>
      <div class="row"><span class="dots">${book.pages.map((_, i) => `<i class="${i <= page ? 'on' : ''}"></i>`).join('')}</span>
      ${last ? '' : '<button data-do="skip">Skip</button>'}<button class="main" data-do="next" data-first>${last ? (book.last ?? 'Continue') : 'Next'}</button></div></article>`,
      {
        next: () => {
          if (last) return done()
          page++
          play('page')
          turn()
        },
        skip: done,
      },
      back,
    )
  }
  turn()
}
function prologue(s, n) {
  const t = stops[s],
    node = t.nodes[n]
  hum(t.who)
  if (ACTED)
    return act(
      t.who ? t.who + '1' : 'summit',
      () => {
        store(advance(save, s, n))
        map(s)
      },
      () => map(s),
    )
  const joins = t.who && t.who !== 'ash' && t.who !== 'io' && !cleared(save, s, n)
  read(
    {
      title: node.title,
      kicker: t.who ? t.name + ' · ' + cast[t.who].name : t.name,
      image: t.who ? t.who + (climbed(save, t.who) ? '-bright' : '-dark') : 'cast-dark',
      wide: !t.who,
      pages: node.pages,
      last: joins ? cast[t.who].name + ' joins the climb' : 'Continue',
    },
    () => {
      store(advance(save, s, n))
      map(s)
    },
    () => map(s),
  )
}

function prepare(s, n, ids = field(save, s, n).ids) {
  const node = stops[s].nodes[n]
  hum(stops[s].who)
  const { fixed, need } = field(save, s, n)
  const known = fixed ? ids : met(save)
  const full = ids.length === (fixed ? ids.length : 3)
  const plan = full ? deckFor(save, ids) : null
  const level = levelAt(s, n)
  const max = { hp: 1480 * vigor(level) * 1.15, attack: 1.18 * force(level) * 1.15, charge: 1.22 }
  const share = (v, top) => Math.min(1, v / top)
  const bar = (label, v) => `<span class="stat">${label}<i><u style="width:${v * 100}%"></u></i></span>`
  const cards = known
    .map((id) => {
      const p = fighter(save, id),
        inside = ids.includes(id)
      return `<button data-do="pick" data-id="${id}" class="fighter ${inside ? 'in' : ''}" aria-pressed="${inside}" ${fixed || (need === id && inside) ? 'data-locked' : ''}>
        <span class="face" style="${likeness(id, climbed(save, id))}"></span>
        <span><b>${p.name} <i class="lv">Lv ${p.level}</i>${need === id ? '<small>must go</small>' : ''}</b><span class="jobs">★ ${role(p.home)} ${role(p.second)}</span>
        ${bar('HP', share(p.max, max.hp))}${bar('Power', share(p.attack, max.attack))}${bar('Speed', share(p.charge, max.charge))}</span></button>`
    })
    .join('')
  const rows = plan
    ? plan
        .map(
          (f, i) => `<div class="plan"><span><kbd>${i + 1}</kbd> ${f.name}</span>${f.roles
            .map((r, j) => {
              const p = fighter(save, ids[j])
              return `<select data-row="${i}" data-col="${j}" aria-label="${f.name}, ${p.name}" style="color:${roles[r].color}">${Object.keys(
                roles,
              )
                .map((k) => `<option value="${k}" ${k === r ? 'selected' : ''}>${k}${k === p.home ? ' ★' : p.fit[k] ? '' : ' −'}</option>`)
                .join('')}</select>`
            })
            .join('')}</div>`,
        )
        .join('')
    : `<p>Choose ${3 - ids.length} more.</p>`
  const road = node.enemy.road
  show(
    'prepare',
    `<div class="sheet"><small class="kicker">${stops[s].name} · ${node.type === 'boss' ? 'Boss' : 'Fight'} · Level ${level}</small><h2>${node.title}</h2>
    <p>${node.brief}</p>
    ${road ? `<p class="roadbox"><b>Road · ${road.text}</b>${road.how} The boss will not fall until this is done.</p>` : ''}
    <div class="halves"><div><h3>${fixed ? 'Party' : 'Choose three'}</h3><div class="fighters">${cards}</div></div>
    <div><h3>Formations</h3>${plan ? `<div class="plan head"><span></span>${ids.map((id) => `<b>${cast[id].name}</b>`).join('')}</div>` : ''}${rows}
    <p class="fine">★ home role, their strongest. − never learned, 25% weaker.${plan ? ' <button data-do="defaults">Restore defaults</button>' : ''}</p></div></div>
    <h3>Depth</h3>
    <div class="choices">${DEPTHS.map((d) => `<button data-do="depth" data-depth="${d}" aria-pressed="${(save.depth ?? 0) === d}" ${d > depthCap(save) && !isPlaytest() ? 'disabled' : ''}>Depth ${d}</button>`).join('')}</div>
    <p class="fine">Depth 0 is the climb as written. Higher Depth repeats the fight harder, with better loot. Depth 6–10 opens after an Ascension.</p>
    <div class="row"><button data-do="back">Back</button><button class="main" data-do="start" data-first ${full ? '' : 'disabled'}>To the fight</button></div></div>`,
    {
      pick: (el) => {
        if ('locked' in el.dataset) return
        const id = el.dataset.id
        const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
        if (next.length <= 3) prepare(s, n, next)
      },
      defaults: () => {
        store(keepDeck(save, ids, defaultDeck(ids)))
        prepare(s, n, ids)
      },
      depth: (el) => {
        store(setDepth(save, +el.dataset.depth, { force: isPlaytest() }))
        prepare(s, n, ids)
      },
      back: () => map(s),
      start: () => {
        if (!fixed) store({ ...save, party: ids })
        fight(s, n, ids)
      },
    },
    () => map(s),
  )
  screen.querySelectorAll('select').forEach((el) => {
    el.onchange = () => {
      plan[+el.dataset.row].roles[+el.dataset.col] = el.value
      el.style.color = roles[el.value].color
      store(keepDeck(save, ids, plan))
    }
  })
}

let lastFight = null
let farmStop = null
function fight(s, n, ids) {
  lastFight = { s, n, ids }
  const t = stops[s],
    node = t.nodes[n]
  const gate = node.type === 'gate'
  const alone = !gate && field(save, s, n).ids.length === 1
  fightOn({
    kind: gate ? 'gate' : 'climb',
    title: node.title,
    brief: alone ? node.brief : '',
    scene: t.scene,
    back: 'Back to the map',
    fixedDeck: gate || alone,
    make: gate ? null : () => setup(save, s, n, ids),
    onEdit: gate || alone ? null : () => prepare(s, n, ids),
    onLeave: (state) => {
      if (state?.result === 'defeat' || state?.result === 'timeout') {
        const next = noteHall(noteFight(structuredClone(save), { win: false }), { burst: peakBurst(state.events) })
        recordRun(next, summarizeFight(state, { title: node.title, depth: save.depth ?? 0, win: false }))
        store(next)
        return defeat(() => map(s))
      }
      map(s)
    },
    onWin: (state) => {
      const first = !cleared(save, s, n)
      let next = advance(save, s, n)
      if (gate) {
        store(next)
        return map(first ? 1 : s)
      }
      const who = stops[s].who
      const opened = first && node.type === 'boss' ? who : null
      const won = award(save, s, n, ids ?? field(save, s, n).ids)
      next = record({ ...next, xp: won.save.xp }, s, n, state.time)
      if (node.type === 'boss' || stops[s]?.key === 'sovereign') {
        next = noteBossClear(next, stops[s].key, { grade: tacticalGrade(state, { boss: node.type === 'boss', sovereign: stops[s].key === 'sovereign' }).grade, time: state.time, depth: save.depth ?? 0 })
      }
      next = noteHall(next, {
        burst: peakBurst(state.events),
        depth: save.depth ?? 0,
        sovereignTime: stops[s]?.key === 'sovereign' ? state.time : undefined,
        gauntletWave: next.gauntletRecords?.bestWave ?? 0,
      })
      const haul = harvest(next, s, n, ids ?? field(save, s, n).ids)
      if (haul.loot) {
        const locked = lockHuntDrop(haul.save, haul.loot)
        haul.save = locked.save
        haul.loot = locked.item
      }
      const grade = tacticalGrade(state, { boss: node.type === 'boss', sovereign: stops[s].key === 'sovereign' })
      const gained = Math.max(0, (haul.save.shards ?? 0) - (next.shards ?? 0))
      const bonus = shardBonus(gained, grade.grade)
      if (bonus) haul.save = { ...haul.save, shards: (haul.save.shards ?? 0) + bonus }
      haul.grade = grade
      haul.shardBonus = bonus
      const filtered = applyAutoSalvage(haul.save, haul.loot, settings.autoSalvage)
      haul.save = filtered.save
      haul.loot = filtered.kept
      haul.salvaged = filtered.summary
      noteSession({ win: true, coins: haul.coins ?? 0, shards: Math.max(0, (haul.save.shards ?? 0) - (next.shards ?? 0)), rune: !!haul.rune, mythic: haul.loot?.rarity === 'mythic', dps: summarizeFight(state, { title: node.title, depth: save.depth ?? 0, win: true }).dps })
      next = noteFight(structuredClone(haul.save), {
        win: true,
        climb: true,
        depth: save.depth ?? 0,
        staggers: state.stats?.staggers ?? 0,
        boss: node.type === 'boss',
        roles: rolesOf(ids ?? field(save, s, n).ids, cast),
      })
      recordRun(next, { ...summarizeFight(state, { title: node.title, depth: save.depth ?? 0, win: true }), grade: grade.grade })
      const unlocked = noteMastery(next, { win: true, depth: save.depth ?? 0, staggers: state.stats?.staggers ?? 0, boss: node.type === 'boss', sovereign: stops[s].key === 'sovereign', ids: ids ?? field(save, s, n).ids })
      if (unlocked.length) masteryBanner = masteryToast(unlocked)
      store(next)
      spoils(won.gains, opened, () => {
        if (stops[s]?.key === 'warden' && first) return ACTED ? act('finale', ending, ending) : ending()
        if (node.after?.length && first) return after(s, node)
        map(s)
      }, haul)
    },
  })
}
function after(s, node) {
  const t = stops[s]
  if (ACTED) return act(t.who + '3', () => map(), () => map())
  hum(t.who)
  read(
    {
      title: cast[t.who].name + ' has climbed',
      kicker: 'The road taken',
      image: t.who + '-bright',
      pages: node.after,
      last: 'Up the stair',
    },
    () => map(),
    () => map(),
  )
}
function ending() {
  hum('opening')
  const total = Object.values(save.best).reduce((a, b) => a + b, 0)
  show(
    'ending',
    `<img class="wash" src="${art('cast-bright')}" alt="The seven in daylight">
    <div class="sheet"><small class="kicker">Past the machine there is weather</small><h2>The Climb Out</h2>
    <div class="fates">${epilogue
      .map(([id, line]) => `<figure><img src="${art(id + '-bright')}" alt=""><figcaption><b>${cast[id].name}</b>${line}${save.vows[id] ? `<em>${vows[id][save.vows[id]]}</em>` : ''}</figcaption></figure>`)
      .join('')}</div>
    <p class="fine">Best times, all fights: ${clock(total)}. Every terrace stays open.</p>
    <div class="row"><button class="main" data-do="map" data-first>Back to the stair</button><button data-do="title">Title</button></div></div>`,
    { map: () => map(), title },
    title,
  )
}
const walkKeys = [
  ['↑ ↓ ← →', 'Walk, or WASD'],
  ['Shift', 'Hurry'],
  ['Space', 'Talk, open, use'],
  ['1–4', 'Powers'],
  ['Esc', 'Menu'],
  ['Click', 'Walk there'],
]
const keyList = [
  ['1–6', 'Shift formation'],
  ['Space', 'Start or pause'],
  ['Q', 'Fire early'],
  ['G', 'Sentry'],
  ['F', 'Focus'],
  ['R', 'Battle speed'],
  ['E', 'Break'],
  ['M', 'Music on or off'],
  ['?', 'Field guide'],
]
let sample = null
function options(back, focusOn = null, walking = null) {
  const level = (walking ?? save)?.level ?? 'standard'
  const slider = (k, name) => `<label><span>${name}</span>
    <input type="range" min="0" max="100" step="5" value="${settings[k]}" data-k="${k}" style="--v:${settings[k]}%">
    <output>${settings[k] || 'Off'}</output></label>`
  const full = !!document.fullscreenElement
  show(
    'options',
    `<div class="panel"><h2>Settings</h2>
    <section><h3>Sound</h3>${slider('music', 'Music')}${slider('sound', 'Effects')}${slider('voice', 'Voice')}</section>
    ${walking || save ? `<section><h3>Difficulty</h3><div class="choices">${Object.entries(levels)
      .map(([k, v]) => `<button data-do="level" data-k="${k}" aria-pressed="${k === level}"><b>${v.name}</b><small>${v.tip}</small></button>`)
      .join('')}</div></section>` : ''}
    ${document.fullscreenEnabled ? `<section><h3>Screen</h3><div class="choices two"><button data-do="window" aria-pressed="${!full}"><b>Window</b></button><button data-do="full" aria-pressed="${full}"><b>Full screen</b></button></div></section>` : ''}
    <section class="controls">${walking ? `<h3>Walking</h3><dl>${walkKeys.map(([k, v]) => `<div><dt><kbd>${k}</kbd></dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}<h3>${walking ? 'Fighting' : 'Controls'}</h3><dl>${keyList.map(([k, v]) => `<div><dt><kbd>${k}</kbd></dt><dd>${v}</dd></div>`).join('')}</dl></section>
    <section><h3>Display</h3>
      <div class="choices">
        <button data-do="reduced" aria-pressed="${!!settings.reducedMotion}"><b>Reduced Motion</b></button>
        <button data-do="compact" aria-pressed="${!!settings.compactNumbers}"><b>Compact Numbers</b></button>
        <button data-do="confirmsalvage" aria-pressed="${!!settings.confirmSalvage}"><b>Confirm Rare+ Salvage</b></button>
      </div></section>
    <section><h3>Auto-salvage</h3>
      <div class="choices">${SALVAGE_FILTERS.map((filter) => `<button data-do="autosalvage" data-filter="${filter}" aria-pressed="${settings.autoSalvage === filter}">${filter === 'off' ? 'Off' : filter === 'common' ? 'Common' : filter === 'uncommon' ? 'Common–Uncommon' : 'Up to Rare'}</button>`).join('')}</div>
      <p class="fine">Mythics, set pieces, and S-grade rolls stay in the bag.</p></section>
    <section><h3>Save backup</h3>
      <textarea data-save-json rows="4" aria-label="Save JSON"></textarea>
      <div class="choices"><button data-do="exportsave">Export save</button><button data-do="importsave">Import save</button></div>
      <p class="fine" data-save-note></p></section>
    <button class="done" data-do="back">Done</button></div>`,
    {
      back: () => {
        sample?.pause()
        back()
      },
      level: (el) => {
        if (walking) walking.level = el.dataset.k
        else store({ ...save, level: el.dataset.k })
        options(back, `[data-k="${el.dataset.k}"]`, walking)
      },
      full: () => document.documentElement.requestFullscreen().then(() => options(back, '[data-do=full]', walking), () => {}),
      window: () => document.fullscreenElement && document.exitFullscreen().then(() => options(back, '[data-do=window]', walking)),
      autosalvage: (el) => {
        keepSetting('autoSalvage', el.dataset.filter)
        options(back, `[data-filter="${el.dataset.filter}"]`, walking)
      },
      reduced: () => {
        keepSetting('reducedMotion', settings.reducedMotion ? 0 : 1)
        options(back, '[data-do=reduced]', walking)
      },
      compact: () => {
        keepSetting('compactNumbers', settings.compactNumbers ? 0 : 1)
        options(back, '[data-do=compact]', walking)
      },
      confirmsalvage: () => {
        keepSetting('confirmSalvage', settings.confirmSalvage ? 0 : 1)
        options(back, '[data-do=confirmsalvage]', walking)
      },
      exportsave: () => {
        const box = screen.querySelector('[data-save-json]')
        const current = unified && rpg ? rpg : walking ?? save
        if (box) box.value = exportSaveJson(current)
        const note = screen.querySelector('[data-save-note]')
        if (note) note.textContent = 'Save JSON ready to copy.'
      },
      importsave: () => {
        const text = screen.querySelector('[data-save-json]')?.value ?? ''
        const note = screen.querySelector('[data-save-note]')
        if (walking || unified) {
          const restored = importSaveJson(text, (raw) => restoreRpg(raw, maps))
          if (!restored) {
            if (note) note.textContent = 'That save JSON is not valid.'
            return
          }
          storeRpg(restored)
          if (note) note.textContent = 'Save restored.'
          return
        }
        const restored = importSaveJson(text, restore)
        if (!restored) {
          if (note) note.textContent = 'That save JSON is not valid.'
          return
        }
        store(restored)
        if (note) note.textContent = 'Save restored.'
      },
    },
    () => {
      sample?.pause()
      back()
    },
  )
  screen.querySelector(focusOn ?? 'input').focus({ preventScroll: true })
  screen.querySelectorAll('input').forEach((el) => {
    el.oninput = () => {
      keepSetting(el.dataset.k, +el.value)
      el.style.setProperty('--v', el.value + '%')
      el.nextElementSibling.textContent = +el.value || 'Off'
      music.level()
      if (sample) sample.volume = settings.voice / 100
    }
    // Let go of a slider to hear what it sounds like now.
    el.onchange = () => {
      if (el.dataset.k === 'sound') play('effect')
      if (el.dataset.k !== 'voice') return
      const id = takeId(...tales.opening.script[0])
      sample?.pause()
      sample = new Audio(window.SHIFTLINE_VOICE?.[id] ?? 'voice/' + id + '.mp3')
      sample.volume = settings.voice / 100
      if (settings.voice) sample.play().catch(() => {})
    }
  })
}
let jumpQuery = ''
let jumpIndex = 0
function closeJump() {
  document.getElementById('jump-palette')?.remove()
}
function paintJump() {
  const host = document.getElementById('jump-palette')
  if (!host) return
  host.innerHTML = jumpHtml(jumpQuery, jumpIndex)
  const input = host.querySelector('[data-jump-query]')
  input?.focus()
  input?.setSelectionRange(jumpQuery.length, jumpQuery.length)
}
function openJump() {
  closeJump()
  const host = document.createElement('div')
  host.id = 'jump-palette'
  document.body.append(host)
  jumpQuery = ''
  jumpIndex = 0
  paintJump()
}
function runJump(id) {
  closeJump()
  if (screen.classList.contains('world')) {
    window.dispatchEvent(new CustomEvent('shiftline-jump', { detail: id }))
    return
  }
  const back = () => map()
  if (id === 'party' || id === 'forge' || id === 'deck' || id === 'dummy') return party(back)
  if (id?.startsWith('build:')) return party(back, id.slice(6))
  if (id === 'codex') {
    codexTab = 'uniques'
    return codex(back)
  }
  if (id === 'bestiary') {
    codexTab = 'bestiary'
    return codex(back)
  }
  if (id === 'relics') return relics(back)
  if (id === 'bounties') return bounties(back)
  if (id === 'map') return map()
  if (id === 'saltfoot') return unified ? leaveClimbToTown() : map()
  if (id === 'settings') return options(back)
}
document.addEventListener(
  'keydown',
  (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault()
      if (document.getElementById('jump-palette')) closeJump()
      else openJump()
      return
    }
    if (!document.getElementById('jump-palette')) return
    if (ev.key === 'Escape') {
      ev.preventDefault()
      ev.stopPropagation()
      closeJump()
      return
    }
    const rows = filterJumps(jumpQuery)
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault()
      ev.stopPropagation()
      jumpIndex = (jumpIndex + (ev.key === 'ArrowDown' ? 1 : -1) + rows.length) % Math.max(1, rows.length)
      paintJump()
      return
    }
    if (ev.key === 'Enter') {
      ev.preventDefault()
      ev.stopPropagation()
      if (rows[jumpIndex]) runJump(rows[jumpIndex].id)
    }
  },
  true,
)
document.addEventListener('input', (ev) => {
  if (!ev.target.matches?.('[data-jump-query]')) return
  jumpQuery = ev.target.value
  jumpIndex = 0
  paintJump()
})
document.addEventListener('click', (ev) => {
  if (ev.target.closest('[data-jump-open]')) {
    ev.preventDefault()
    openJump()
    return
  }
  const pick = ev.target.closest('[data-jump]')
  if (pick) runJump(pick.dataset.jump)
})
document.addEventListener('keydown', (ev) => {
  if (document.getElementById('jump-palette')) return
  if (screen.hidden || screen.classList.contains('world') || ev.metaKey || ev.ctrlKey || ev.altKey) return
  if (typingInField(ev.target) && ev.key !== 'Escape') return
  if (!started && !['Tab', 'Shift', 'Escape'].includes(ev.key)) {
    ev.preventDefault()
    if (!ev.repeat) screen.querySelector('.press').click()
    return
  }
  if (ev.key === '?' && !ev.target.matches?.('input, textarea, select')) {
    ev.preventDefault()
    return guidePanel(() => map())
  }
  if (ev.key === 'Escape' && escape) {
    ev.preventDefault()
    escape()
  }
  // Arrows walk the buttons, so the climb can be played without a mouse.
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]
  const sideways = ev.key === 'ArrowLeft' || ev.key === 'ArrowRight'
  if (step && !ev.target.matches('select') && !(sideways && ev.target.matches('input'))) {
    const all = [...screen.querySelectorAll('button:enabled, select, input')]
    const i = all.indexOf(document.activeElement)
    ev.preventDefault()
    all[(i + step + all.length) % all.length]?.focus()
  }
})
keepFitting(screen, document.querySelector('main'))
title()
