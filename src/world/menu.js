// The panels: party, gear, embers, bag, formations, journal, and Hask's counter.
import { roles } from '../content.js'
import { total, CAP } from '../growth.js'
import { cast, defaultDeck } from '../campaign.js'
import { badgesFor, itemMarks } from '../identity.js'
import * as S from './state.js'
import { items, gear, slots, embers, vows, vowLevels, foes, shop } from './data.js'
import { play } from '../sfx.js'
import { bulkSalvagePlan, BULK_RARITIES, convertCost, describeItem, DEPTHS, depthRewardTip, RARITY, rerollPrice, SLOTS, spareSetPiece, temperCost, upgradeCost } from '../loot.js'
import { BOUNTIES, bountyReady, noteDummy } from '../bounties.js'
import { affixBadges } from '../foeaffix.js'
import { KEYSTONES, TREES } from '../specs.js'
import { compareLoot, deltaHtml, sheetDelta, sheetOf } from '../build.js'
import { dummyEnemy, dummyFromWorld, dummyProfileEnemy, DUMMY_PROFILES, DUMMY_TIMES } from '../dummy.js'
import { LOADOUT_SLOTS } from '../loadouts.js'
import { applyComp, compsHtml, snapshotComp, validComps, COMP_NAMES } from '../comps.js'
import { isPlaytest } from '../playtest.js'
import { cleanDeckName, deckEditorHtml, paradigmName } from '../paradigm.js'
import { huntMatch, lockHuntDrop, pinHunt } from '../hunt.js'
import { matrixHtml, partyMatrix } from '../matrix.js'
import { runsHtml } from '../analytics.js'
import { codexCounts, codexSearchBox, codexSearchHtml, codexTabs } from '../codex.js'
import { claimRequest, requestsHtml } from '../requests.js'
import { stashControls, stashView } from '../stash.js'
import { SHOP, buyShop, craftUndiscoveredMythic, oddsTip, pityLine, shopCost, shopPullHtml } from '../shop.js'
import { exportBuildCode, importBuildCode, previewBuildCode, exportSaveJson, importSaveJson, buildShareUrl, buildTextSummary } from '../codes.js'
import { restoreRpg } from '../rpg.js'
import { maps } from './maps.js'
import { applyOptimize, optimizeHtml, previewOptimize } from '../optimize.js'
import { masteryHtml, noteMastery } from '../mastery.js'
import { campHtml, markBanter, nextBanter } from '../camp.js'
import { templateDeck } from '../paradigm.js'
import { autoSocketBest, autoSocketPreview, fuseRunes, runeName, socketCount, socketRune, unsocketRune } from '../runes.js'
import { badgeHtml, fuseAllReady, fuseReadyCount, hudBadges, runeMatchesFilter, runeSatchelHtml, temperPlan } from '../forge.js'
import { IMPRINTS, imprintCost } from '../loot.js'
import { guideHtml } from '../guide.js'
import { settings, keep, allowSalvage } from '../settings.js'
import { ascensionForecast, ascensionForecastHtml } from '../forecast.js'
import { SALVAGE_FILTERS } from '../farm.js'
import { contributionHtml } from '../contrib.js'
import { gearPowerHtml, isUpgradeFor } from '../pwr.js'
import { applySalvageDowngrades, noteHall, personalBestsHtml, salvageDowngradeLabel, salvageDowngradePlan } from '../records.js'
import { profileHtml } from '../profile.js'
import { synergyChipsHtml } from '../synergy.js'
import { allocateSpecs, specPresetHtml } from '../specpreset.js'
import { loadoutDelta, loadoutDeltaHtml } from '../loadoutdelta.js'

const role = (r) => `<i class="role" style="--r:${roles[r].color}">${r}</i>`
const part = (xp, level) => (level >= CAP ? 1 : (xp - total(level)) / (total(level + 1) - total(level)))
const bar = (v, kind = '') => `<span class="bar ${kind}"><u style="width:${Math.max(0, Math.min(1, v)) * 100}%"></u></span>`
const boon = (g) =>
  [
    g.hp && `${g.hp > 0 ? '+' : ''}${g.hp} HP`,
    g.atk && `${g.atk > 0 ? '+' : ''}${g.atk}% power`,
    g.chg && `${g.chg > 0 ? '+' : ''}${g.chg}% speed`,
    g.calm && 'no Jam',
    g.mend && `+${g.mend} HP a second`,
    g.purse && '+50% coins',
    ...Object.entries(g.begin ?? {}).map(([k, v]) => `opens with ${k[0].toUpperCase() + k.slice(1)}, ${v}s`),
  ]
    .filter(Boolean)
    .join(' · ')
const tabs = { party: 'Party', gear: 'Gear', specs: 'Specs', forge: 'Forge', sheet: 'Sheet', bounties: 'Bounties', relics: 'Relics', mastery: 'Mastery', camp: 'Camp', codex: 'Codex', runs: 'Runs', guide: 'Guide', embers: 'Embers', formations: 'Plans', bag: 'Bag', journal: 'Journal', system: 'System' }
const TAB_GROUPS = [
  ['primary', ['party', 'gear', 'specs', 'forge', 'sheet']],
  ['tools', ['bounties', 'relics', 'mastery', 'camp', 'codex', 'runs', 'guide']],
  ['more', ['embers', 'formations', 'bag', 'journal', 'system']],
]
const pct = (n) => Math.round(n * 100) + '%'
const lootLine = (item) =>
  item
    ? `${itemMarks(item).html}<b style="color:${RARITY[item.rarity].color}">${item.locked ? '★ ' : ''}${item.name}</b><span>${RARITY[item.rarity].name} · i${item.ilvl} · ${describeItem(item)}</span>`
    : '<b>Nothing</b>'
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const dummyHtml = (report) =>
  report
    ? `<div class="dummy-report"><p><b>${report.damage}</b> damage · <b>${report.dps}</b> DPS · ${report.seconds}s · Depth ${report.depth}</p>
      <p>Staggers ${report.staggers}${report.fastest != null ? ' · fastest ' + report.fastest.toFixed(2) + 's' : ''} · Heal ${report.heal} · Taken ${report.taken} · Mitigated ${report.mitigated} · Blocks ${report.blocks}</p>
      <p class="fine">${report.party.map((p) => `${p.name} ${p.damage}`).join(' · ')}</p>
      ${contributionHtml(report.party)}
      <p class="fine">${(report.affixes ?? []).map((a) => a.name).join(' · ') || 'No enemy affixes'}</p></div>`
    : '<p class="fine">Run the dummy to score this party’s current build.</p>'
import { compShootoutHtml, compShootoutRows, deltaStripHtml, dummyDelta, shootoutHtml, shootoutRows } from '../compare.js'
import { noteSession, resetSession, sessionHtml } from '../session.js'
let dummyBaseline = null
let dummyShootout = null
let dummyCompShootout = null
let buildDraft = ''
let buildNote = ''
const loadoutHtml = (save, who) =>
  `<h3>Loadouts</h3><p class="fine">Save specs, rolled gear, and the socketed keystone. Load swaps this character in one click.</p>` +
  Array.from({ length: LOADOUT_SLOTS }, (_, i) => {
    const pack = save.loadouts?.[who]?.[i]
    const delta = pack ? loadoutDeltaHtml(loadoutDelta(save, who, i, S.fighter, { level: S.levelIn(save, who), stacks: save.ascend?.[who] ?? 0, people: save.met ?? save.party })) : ''
    return `<div class="row loadout"><b>${pack ? esc(pack.name) : 'Empty slot ' + (i + 1)}</b>
      ${delta}
      <button data-do="saveloadout" data-slot="${i}" data-k="save-loadout-${i}">Save</button>
      ${pack ? `<button data-do="loadloadout" data-slot="${i}" data-k="load-loadout-${i}">Load</button>
      <button data-do="nameloadout" data-slot="${i}" data-k="name-loadout-${i}">Rename</button>` : ''}</div>`
  }).join('') +
  `<h3>Build code</h3><p class="fine"><button data-do="exportbuild" data-k="export-build">Copy SL1 Code</button> <button data-do="copybuildurl" data-k="copy-build-url">Copy Build URL</button> <button data-do="copysummary" data-k="copy-summary">Copy Summary</button> <button data-do="previewbuild" data-k="preview-build">Preview import</button> <button data-do="importbuild" data-k="import-build">Import build code</button></p>
   <textarea data-build-code rows="3" aria-label="Build code">${buildDraft}</textarea>${buildNote ? `<p class="fine">${buildNote}</p>` : ''}`

// Draws, listens, and draws again, putting the highlight back where it was.
function live(el, render, on, keep = null) {
  let resetScroll = false
  const paint = () => {
    const was = el.contains(document.activeElement) ? document.activeElement.dataset.k : null
    const top = resetScroll ? 0 : (el.querySelector('.body')?.scrollTop ?? 0)
    resetScroll = false
    el.innerHTML = render()
    keep?.(el)
    const body = el.querySelector('.body')
    if (body) body.scrollTop = top
    ;(el.querySelector(`[data-k="${CSS.escape(was ?? '')}"]:enabled`) ?? el.querySelector('[data-first]') ?? el.querySelector('.body button:enabled') ?? el.querySelector('button:enabled'))?.focus({ preventScroll: true })
  }
  el.onclick = (ev) => {
    const b = ev.target.closest('[data-do]')
    if (!b || b.disabled) return
    const r = on[b.dataset.do]?.(b)
    if (b.dataset.do === 'tab' || b.dataset.do === 'who') resetScroll = true
    if (r !== 'gone') {
      play(r === false ? 'no' : (typeof r === 'string' && r) || 'ui')
      paint()
    }
  }
  el.onchange = (ev) => {
    const b = ev.target.closest('select, [data-deck-name]')
    if (b) on.pick?.(b), paint()
  }
  el.oninput = (ev) => {
    const box = ev.target.closest('[data-codex-search]')
    if (!box) return
    codexQuery = box.value
    paint()
    const again = el.querySelector('[data-codex-search]')
    if (again) {
      again.focus()
      again.setSelectionRange(again.value.length, again.value.length)
    }
  }
  paint()
}
let lastTab = 'party'
export function menu(el, ctx) {
  const { save, names, faces } = ctx
  let tab = ctx.tab ?? lastTab
  if (tab === 'formations' && save.party.length < 2) tab = 'party'
  let who = ctx.who && (save.met ?? save.party).includes(ctx.who) ? ctx.who : save.party[0]
  let slot = null
  let note = ''
  let inspect = null
  let stashFilter = 'all'
  let runeTypeFilter = null
  let stashSort = 'newest'
  let upgradesOnly = false
  let profileOpen = false
  let dummySec = 15
  let dummyDepth = save.depth ?? 0
  let dummyProfile = 'standard'
  let dummySurge = false
  let dummyReport = null
  let codexTab = 'uniques'
  let codexDepth = 0
  let codexQuery = ''
  let optimizeGoal = 'power'
  let optimizePreview = null
  let relicNote = ''
  let relicPull = null
  let saveDraft = ''
  let saveNote = ''
  const person = (id, extra = '') => `<button data-do="who" data-id="${id}" data-k="who-${id}" class="face ${id === who ? 'on' : ''}"><canvas data-who="${id}" width="16" height="16"></canvas><span>${names[id]}</span>${extra}</button>`
  const people = () => `<nav class="people">${save.party.map((id) => person(id, S.openVows(save, id) || S.openSpecs(save, id) ? '<em>!</em>' : '')).join('')}</nav>`
  const pages = {
    party() {
      const p = S.fighter(save, who),
        xp = S.xpOf(save, who)
      return `${people()}<div class="split"><section>
        <h3>${names[who]} <small>Level ${p.level}</small>${badgesFor(save, who, cast).html}</h3>
        <div class="stat"><b>HP</b>${bar(p.now / p.max, 'hp')}<span>${p.now}/${p.max}</span></div>
        <div class="stat"><b>XP</b>${bar(part(xp, p.level), 'xp')}<span>${p.level >= CAP ? 'Top' : total(p.level + 1) - xp + ' to go'}</span></div>
        <div class="stat"><b>Power</b>${bar(p.attack / 3)}<span>${Math.round(p.attack * 100)}</span></div>
        <div class="stat"><b>Speed</b>${bar(p.charge / 1.6)}<span>${Math.round(p.charge * 100)}</span></div>
        <div class="stat"><b>ATB</b><span class="pips">${'<u></u>'.repeat(p.slots)}</span><span>${p.slots} slots</span></div>
        <p class="jobs">${[p.home, p.second, p.third].map((r) => `${role(r)} ${Math.round((p.fit[r] ?? 0.75) * 100)}%`).join(' &nbsp; ')}</p>
        <p class="fine">${S.openSpecs(save, who)} spec points left.</p>
        <div class="who">${(save.met ?? save.party).filter((id) => names[id]).map((id) => `<button data-do="roster" data-id="${id}" data-k="roster-${id}">${save.party.includes(id) ? 'Bench' : 'Field'} ${names[id]}${badgesFor(save, id, cast).html}</button>`).join('')}</div>
        </section><section><h3>Vows</h3>${vowLevels
          .map((n, i) => {
            const can = p.level >= n
            return `<div class="vow ${can ? '' : 'shut'}"><small>Lv ${n}</small>${(vows[who]?.[i] ?? [])
              .map((v, k) => `<button data-do="vow" data-n="${i}" data-pick="${k}" data-k="vow-${i}-${k}" aria-pressed="${save.vows[who][i] === k}" ${can ? '' : 'disabled'}><b>${can ? v.name : '· · ·'}</b><span>${can ? v.tip : ''}</span></button>`)
              .join('')}</div>`
          })
          .join('')}<p class="fine">Choose one of each pair. You can change your mind.</p></section></div>`
    },
    gear() {
      const worn = save.worn[who]
      const now = S.fighter(save, who)
      const rows = Object.entries(slots)
        .map(([k, name]) => `<button data-do="slot" data-slot="${k}" data-k="slot-${k}" class="row ${slot === k ? 'on' : ''}"><small>${name}</small><b>${worn[k] ? gear[worn[k]].name : 'Nothing'}</b><span>${worn[k] ? boon(gear[worn[k]]) : ''}</span></button>`)
        .join('')
      const lootRows = Object.entries(SLOTS)
        .map(([k, name]) => {
          const item = save.loot.find((x) => x.id === save.wornLoot[who]?.[k])
          return `<button data-do="slot" data-slot="loot-${k}" data-k="loot-${k}" class="row ${slot === 'loot-' + k ? 'on' : ''}"><small>${name}</small>${lootLine(item)}</button>`
        })
        .join('')
      const can = slot && !String(slot).startsWith('loot-') ? Object.keys(save.trunk).filter((k) => gear[k].slot === slot && S.canWear(who, k)) : []
      const lootSlot = String(slot ?? '').startsWith('loot-') ? slot.slice(5) : null
      const spare = lootSlot ? stashView(save.loot.filter((item) => item.slot === lootSlot && item.id !== save.wornLoot[who]?.[lootSlot]), stashFilter, stashSort, upgradesOnly ? (item) => isUpgradeFor(save, who, item, S.fighter) : null) : []
      const diff = (k) => deltaHtml(sheetDelta(now, S.fighter(save, who, { ...worn, [slot]: k })))
      return `${people()}<div class="split"><section><h3>${names[who]}</h3>${rows}${lootRows}${optimizeHtml(optimizePreview, deltaHtml)}
        <p class="fine">HP ${now.max} · Power ${Math.round(now.attack * 100)} · Speed ${Math.round(now.charge * 100)}</p></section>
        <section><h3>${slot ? 'In the pack' : 'Pick a slot'}</h3><button data-do="salvagedown" data-k="salvage-down" ${salvageDowngradePlan(save, S.fighter).count ? '' : 'disabled'}>${salvageDowngradeLabel(salvageDowngradePlan(save, S.fighter))}</button>${lootSlot ? stashControls(stashFilter, stashSort, upgradesOnly) : ''}${
          lootSlot
            ? spare.map((item) => {
                const wearer = Object.keys(save.wornLoot ?? {}).find((id) => Object.values(save.wornLoot[id] ?? {}).includes(item.id))
                return `<button data-do="wearloot" data-item="${item.id}" data-k="wearloot-${item.id}" class="row">${gearPowerHtml(save, who, item, S.fighter)}${lootLine(item)}${wearer ? `<em>Worn by ${names[wearer] ?? cast[wearer]?.name ?? wearer}</em>` : ''}${deltaHtml(compareLoot(save, who, lootSlot, item.id, S.fighter))}</button>`
              }).join('') +
              (save.wornLoot[who]?.[lootSlot] ? '<button data-do="wearloot" data-k="loot-off" class="row"><b>Take it off</b></button>' : '') +
              (!spare.length ? '<p class="fine">No rolled gear for this slot yet. Win fights, then visit the Forge.</p>' : '')
            : slot
              ? can.map((k) => `<button data-do="wear" data-item="${k}" data-k="wear-${k}" class="row"><b>${gear[k].name}${save.trunk[k] > 1 ? ' ×' + save.trunk[k] : ''}</b><span>${boon(gear[k])}</span>${diff(k)}</button>`).join('') +
                (worn[slot] && slot !== 'hand' ? '<button data-do="wear" data-k="off" class="row"><b>Take it off</b></button>' : '') +
                (!can.length ? '<p class="fine">Nothing else that fits here.</p>' : '')
              : ''
        }</section></div>`
    },
    specs() {
      const tree = TREES[who]
      const taken = save.specs[who] ?? []
      const left = S.openSpecs(save, who)
      const branch = (key, title) =>
        `<h3>${title}</h3>` +
        tree.nodes
          .filter((n) => n.branch === key)
          .map((n) => {
            const on = taken.includes(n.id)
            const ready = S.levelIn(save, who) >= 1 && (on || (n.req.every((r) => taken.includes(r)) && left >= n.cost))
            return `<button data-do="spec" data-node="${n.id}" data-k="spec-${n.id}" class="row ${on ? 'on' : ''}" ${ready || on ? '' : 'disabled'}><b>${n.name}</b><span>${n.tip} · ${n.cost} pt${n.req.length ? ' · needs ' + n.req.map((id) => tree.nodes.find((x) => x.id === id).name).join(', ') : ''}</span></button>`
          })
          .join('')
      const carried = S.carried(save, who)
      return `${people()}${profileHtml(save, who, profileOpen)}<p class="lead">${names[who]} · ${tree.virtue} against ${tree.sin}. ${left} of ${S.specCap(save, who)} points left. Respec is free.</p>
        ${specPresetHtml()}
        <div class="split"><section>${branch('virtue', tree.virtue)}${branch('feat', 'Cross-role feats')}</section>
        <section>${branch('sin', tree.sin)}
          <h3>Ember keystone</h3>
          ${carried
            .map((k) => `<button data-do="socket" data-ember="${k}" data-k="socket-${k}" class="row ${save.sockets[who] === k ? 'on' : ''}"><b>${embers[k].name}</b><span>${KEYSTONES[k].tip}</span></button>`)
            .join('') || '<p class="fine">Carry an ember to socket it as a keystone.</p>'}
          ${save.sockets[who] ? '<button data-do="socket" data-k="unsocket" class="row"><b>Clear keystone</b></button>' : ''}
          <button data-do="respec" data-k="respec" class="row"><b>Respec ${names[who]}</b><span>Refund every spec point.</span></button>
        </section></div>`
    },
    forge() {
      const bag = stashView(save.loot ?? [], stashFilter, stashSort, upgradesOnly ? (item) => isUpgradeFor(save, who, item, S.fighter) : null)
      const looking = bag.find((item) => item.id === inspect)
      const bulk = BULK_RARITIES.map((rarity) => {
        const plan = bulkSalvagePlan(save, rarity)
        return `<button data-do="bulk" data-rarity="${rarity}" data-k="bulk-${rarity}" ${plan.count ? '' : 'disabled'}>Salvage ${RARITY[rarity].name} · ${plan.count} · +${plan.shards} shards</button>`
      }).join('')
      return `${people()}<p class="lead">${save.coins} coins · ${save.shards ?? 0} salvage shards · ${save.setTokens ?? 0} set tokens. Compare against ${names[who]}’s worn piece. Lock one affix, then reroll the rest. Temper to +5. A set token, or a spare piece of the same set, converts the slot.</p>
        <div class="who">${bulk}<button data-do="salvagedown" data-k="salvage-down" ${salvageDowngradePlan(save, S.fighter).count ? '' : 'disabled'}>${salvageDowngradeLabel(salvageDowngradePlan(save, S.fighter))}</button></div>
        ${runeSatchelHtml(save, runeTypeFilter)}
        <p class="fine">${Object.entries(save.runes ?? {}).filter(([id]) => runeMatchesFilter(id, runeTypeFilter)).map(([id, n]) => `${runeName(id)} ×${n}`).join(' · ') || 'No loose Runes.'} ${Object.entries(save.runes ?? {}).filter(([id, n]) => n >= 3 && runeMatchesFilter(id, runeTypeFilter)).map(([id]) => `<button data-do="fuse" data-rune="${id}" data-k="fuse-${id}">Fuse 3 ${runeName(id)}</button>`).join('')}${fuseReadyCount(save) ? `<button data-do="fuseall" data-k="fuse-all">Fuse All Ready · ${fuseReadyCount(save)}</button>` : ''} <button data-do="autosocket" data-k="auto-socket">${autoSocketPreview(save, who)}</button></p>
        <h3>Auto-salvage</h3>
        <div class="who">${SALVAGE_FILTERS.map((filter) => `<button data-do="autosalvage" data-filter="${filter}" data-k="auto-${filter}" aria-pressed="${settings.autoSalvage === filter}">${filter === 'off' ? 'Off' : filter === 'common' ? 'Common' : filter === 'uncommon' ? 'Common–Uncommon' : 'Up to Rare'}</button>`).join('')}</div>
        <p class="fine">Mythics, set pieces, and S-grade rolls are never auto-salvaged.</p>
        ${stashControls(stashFilter, stashSort, upgradesOnly)}
        ${looking ? `<p class="fine">If ${names[who]} wears ${looking.name}: ${deltaHtml(compareLoot(save, who, looking.slot, looking.id, S.fighter)) || 'no change'}</p>` : ''}
        ${
          bag
            .map((item) => {
              const reroll = rerollPrice(item)
              const up = upgradeCost(item)
              const temper = temperCost(item)
              const convert = convertCost(item)
              const worn = Object.values(save.wornLoot ?? {}).some((piece) => Object.values(piece ?? {}).includes(item.id))
              const convertible = !worn && ((save.setTokens ?? 0) >= 1 || !!spareSetPiece(save, item))
              return `<div class="row loot ${item.rarity} ${itemMarks(item).className} ${inspect === item.id ? 'on' : ''}">${gearPowerHtml(save, who, item, S.fighter)}${itemMarks(item).html}<b style="color:${RARITY[item.rarity].color}">${item.locked ? '★ ' : ''}${item.name}${(item.temper | 0) ? ' +' + item.temper : ''}</b><span>${RARITY[item.rarity].name} ${SLOTS[item.slot]} · i${item.ilvl} · ${describeItem(item)}</span>
                ${deltaHtml(compareLoot(save, who, item.slot, item.id, S.fighter))}
                <div class="who">
                  <button data-do="inspect" data-item="${item.id}" data-k="inspect-${item.id}">Compare</button>
                  <button data-do="lock" data-item="${item.id}" data-k="lock-${item.id}">${item.locked ? 'Unlock' : 'Lock'}</button>
                  ${item.affixes.map((_, i) => `<button data-do="lockaffix" data-item="${item.id}" data-affix="${i}" data-k="affix-${item.id}-${i}">${item.affixLock === i ? 'Unlock affix ' : 'Lock affix '}${i + 1}</button>`).join('')}
                  <button data-do="reroll" data-item="${item.id}" data-k="reroll-${item.id}">${Number.isInteger(item.affixLock) ? 'Reroll unlocked' : 'Reroll'} ${reroll.coins}c${reroll.shards ? ' +' + reroll.shards + 's' : ''}</button>
                  <button data-do="upgrade" data-item="${item.id}" data-k="upgrade-${item.id}">Upgrade ${up.coins}c +${up.shards}s</button>
                  <button data-do="temper" data-item="${item.id}" data-k="temper-${item.id}" ${(item.temper | 0) >= 5 ? 'disabled' : ''}>Temper +${(item.temper | 0) + 1} · ${temper.shards}s</button>
                  ${(() => { const plan = temperPlan(item, save.shards ?? 0); return plan.steps ? `<button data-do="tempermax" data-item="${item.id}" data-k="tempermax-${item.id}">Temper Max · +${plan.to} · ${plan.cost}s</button>` : '' })()}
                  ${(item.temper | 0) >= 5 ? Object.entries(IMPRINTS).map(([key, imprint]) => `<button data-do="imprint" data-item="${item.id}" data-imprint="${key}" data-k="imprint-${item.id}-${key}">${item.imprint === key ? 'Imprinted ' : 'Imprint '}${imprint.name} · ${imprintCost().coins}c + ${imprintCost().shards}s</button>`).join('') : ''}
                  ${item.set ? Object.keys(SLOTS).filter((slot) => slot !== item.slot).map((slot) => `<button data-do="convert" data-item="${item.id}" data-slot="${slot}" data-k="convert-${item.id}-${slot}" ${convertible ? '' : 'disabled'}>To ${SLOTS[slot]} · ${(save.setTokens ?? 0) >= 1 ? '1 token' : convert.coins + 'c +' + convert.shards + 's'}${convertible ? '' : ' · needs spare or token'}</button>`).join('') : ''}
                  <button data-do="salvage" data-item="${item.id}" data-k="salvage-${item.id}" ${item.locked || worn ? 'disabled' : ''}>Salvage</button>
                  ${socketCount(item) ? (item.runes ?? []).map((rune, slot) => rune ? `<button data-do="pullrune" data-item="${item.id}" data-slot="${slot}" data-k="pull-${item.id}-${slot}">Unsocket ${runeName(rune)}</button>` : Object.keys(save.runes ?? {}).filter((id) => runeMatchesFilter(id, runeTypeFilter)).map((id) => `<button data-do="setrune" data-item="${item.id}" data-slot="${slot}" data-rune="${id}" data-k="set-${item.id}-${slot}-${id}">Socket ${runeName(id)}</button>`).join('')).join('') : ''}
                </div></div>`
            })
            .join('') || '<p class="fine">No rolled gear yet. Repeat a fight, raise Depth on the Sheet, and loot will start to drop.</p>'
        }`
    },
    relics() {
      const depth = save.depth ?? 0
      const terrace = save.climbAt?.[0] ?? 1
      const ware = (key) => {
        const cost = shopCost(key, { depth, terrace })
        return `<button data-do="buyrelic" data-ware="${key}" data-k="ware-${key}" ${(save.coins ?? 0) < cost ? 'disabled' : ''}>${SHOP[key].name} · ${cost} coins</button>`
      }
      return `<p class="lead">${save.coins} coins · ${save.shards ?? 0} shards · ${save.setTokens ?? 0} set tokens. Depth ${depth}, terrace ${terrace}.</p>
        <p class="fine">Mystery relic odds: ${oddsTip(depth)}</p>
        <p class="fine">${pityLine(save)}</p>
        <div class="who">${ware('pouch')}${ware('token')}${ware('runepouch')}${ware('weapon')}${ware('armor')}${ware('relic')}</div>
        <button data-do="craftmythic" data-k="craft-mythic" ${(save.shards ?? 0) < 16 || (save.setTokens ?? 0) < 1 ? 'disabled' : ''}>Forge Undiscovered Mythic · 16 shards + 1 set token</button>
        ${relicNote ? `<p class="fine">${relicNote}</p>` : ''}
        ${relicPull ? shopPullHtml(save, (save.loot ?? []).find((item) => item.id === relicPull), S.fighter, (id) => names[id]) : ''}`
    },
    guide() {
      return guideHtml()
    },
    mastery() {
      return personalBestsHtml(save) + masteryHtml(save)
    },
    camp() {
      const ids = (save.met ?? save.party).filter((id) => names[id])
      return `<p class="lead">Camp. Each line follows how that person is built right now.</p>${campHtml(save, ids.length ? ids : save.party)}`
    },
    codex() {
      return `${personalBestsHtml(save)}${codexSearchBox(codexQuery)}<div class="who">${codexTabs(codexTab, codexQuery ? codexCounts(save, codexQuery, codexDepth) : null)}</div>${codexSearchHtml(save, codexTab, codexDepth, codexQuery)}`
    },
    runs() {
      return sessionHtml() + runsHtml(save.runs)
    },
    bounties() {
      return `${requestsHtml(save)}<p class="lead">${save.coins} coins · ${save.shards ?? 0} shards · ${save.setTokens ?? 0} set tokens. Contracts repeat after you claim them. Playtest progress stays in the playtest save.</p>
        ${BOUNTIES.map((bounty) => {
          const have = save.bounties?.progress?.[bounty.id] ?? 0
          const ready = bountyReady(save, bounty.id)
          const pay = [bounty.reward.shards ? bounty.reward.shards + ' shards' : '', bounty.reward.coins ? bounty.reward.coins + ' coins' : '', bounty.reward.token ? bounty.reward.token + ' set token' : '', bounty.reward.drop ? 'a ' + bounty.reward.drop + ' drop' : ''].filter(Boolean).join(' · ')
          return `<div class="row"><b>${bounty.name}</b><span>${bounty.tip} ${have}/${bounty.need}. Reward: ${pay}.</span>
            <button data-do="claim" data-bounty="${bounty.id}" data-k="claim-${bounty.id}" ${ready ? '' : 'disabled'}>${ready ? 'Claim' : 'In progress'}</button></div>`
        }).join('')}`
    },
    sheet() {
      const p = S.fighter(save, who)
      const sheet = sheetOf(p)
      const row = (k, v) => `<div class="stat"><b>${k}</b><span></span><span>${v}</span></div>`
      return `${people()}<div class="split"><section>
        <h3>${names[who]} build</h3>
        ${profileHtml(save, who, profileOpen)}
        ${synergyChipsHtml(save, who)}
        ${row('HP', sheet.hp)}
        ${row('ATK', sheet.atk.toFixed(3) + '×')}
        ${row('ATB / sec', sheet.chargePerSec.toFixed(3))}
        ${row('Chain gain', pct(sheet.chain))}
        ${row('Chain hold', '+' + sheet.hold.toFixed(2) + 's')}
        ${row('Stagger', '+' + sheet.stagger.toFixed(1) + 's')}
        ${row('Stagger ATB', pct(sheet.staggerCharge))}
        ${row('Regen', sheet.regen + ' / s')}
        ${row('Jam', sheet.calm ? 'Immune' : 'Open')}
        ${row('Overheal', sheet.overheal ? 'Builds chain' : 'None')}
        <p class="jobs">${Object.entries(sheet.fit).map(([r, v]) => `<span class="job">${role(r)} ${pct(v)}</span>`).join('')}</p>
        <p class="fine">Opens with ${Object.keys(sheet.begin).length ? Object.entries(sheet.begin).map(([k, v]) => `${k} ${v}s`).join(', ') : 'no buffs'}.</p>
        <p class="fine">${sheet.traits.length ? sheet.traits.join(' · ') : 'No spec or unique traits yet.'}</p>
        <p class="fine">${sheet.sets.length ? 'Sets: ' + sheet.sets.join(' · ') : 'No set bonuses.'}</p>
        <p class="fine">${sheet.resonance.length ? 'Resonance: ' + sheet.resonance.join(' · ') : 'No ember resonance.'}</p>
        <p class="fine">Ascension ${sheet.ascend ?? 0}${S.canAscend(save, who) ? ' · ready to ascend' : (sheet.ascend ?? 0) >= 5 ? ' · capped' : sheet.level >= 20 ? '' : ' · reach level 20 to ascend'}.</p>
        ${ascensionForecastHtml(ascensionForecast(save, who, S.fighter))}
        ${S.canAscend(save, who) ? '<button data-do="ascend" data-k="ascend" class="row"><b>Ascend</b><span>Reset to level 1. Keep a permanent stack: stronger growth, +2 spec points, Depth up to 10.</span></button>' : ''}
        ${loadoutHtml(save, who)}
        </section><section>
        <h3>Recent runs</h3>
        ${runsHtml(save.runs)}
        ${compsHtml(save)}
        <h3>Party matrix</h3>
        ${matrixHtml(partyMatrix(save, save.party, S.fighter, S.deckOf(save)), save, S.fighter)}
        <h3>Target Dummy</h3>
        <p class="lead">A deterministic headless fight using the live combat ticks and the same bot as the tests. Same build, same numbers.</p>
        <div class="who">${DUMMY_TIMES.map((n) => `<button data-do="dummytime" data-sec="${n}" data-k="dummy-${n}" aria-pressed="${dummySec === n}">${n}s</button>`).join('')}</div>
        <div class="who">${DUMMY_PROFILES.map(([key, label]) => `<button data-do="dummyprofile" data-profile="${key}" data-k="dummy-profile-${key}" aria-pressed="${dummyProfile === key}">${label}</button>`).join('')}</div>
        <div class="who">${DEPTHS.map((d) => `<button data-do="dummydepth" data-depth="${d}" data-k="dummy-depth-${d}" aria-pressed="${dummyDepth === d}">Depth ${d}</button>`).join('')}</div>
        <button data-do="dummysurge" data-k="dummy-surge" aria-pressed="${dummySurge}">Use Surge · ${dummySurge ? 'On' : 'Off'}</button>
        <button data-do="dummyrun" data-k="dummy-run" class="row"><b>Run dummy</b><span>${dummySec}s · ${DUMMY_PROFILES.find(([key]) => key === dummyProfile)?.[1] ?? 'Standard Dummy'}</span></button>
        <button data-do="pinbaseline" data-k="pin-baseline" ${dummyReport ? '' : 'disabled'}>Pin Baseline (A)</button>
        <button data-do="shootout" data-k="shootout">Compare Saved Loadouts</button>
        <button data-do="compshootout" data-k="compshootout">Compare Party Comps</button>
        <p class="fine affixes">${affixBadges(dummyProfileEnemy(dummyProfile, dummyDepth)) || 'No dummy affixes at this Depth.'}</p>
        ${dummyHtml(dummyReport)}
        ${dummyBaseline && dummyReport ? deltaStripHtml(dummyDelta(dummyBaseline, dummyReport)) : ''}
        ${dummyCompShootout ? compShootoutHtml(dummyCompShootout) : shootoutHtml(dummyShootout)}
        <h3>Depth</h3>
        <p class="lead">Repeatable fights. Higher Depth raises enemy HP, power, wards and armor, and improves loot. Depth 2+ adds enemy affixes. Depth 6–10 opens after an Ascension.</p>
        <div class="who">${DEPTHS.map((d) => `<button data-do="depth" data-depth="${d}" data-k="depth-${d}" aria-pressed="${(save.depth ?? 0) === d}" ${d > S.depthCap(save) && !isPlaytest() ? 'disabled' : ''}>Depth ${d}</button>`).join('')}</div>
        <p class="fine">Current Depth ${save.depth ?? 0}. ${depthRewardTip(save.depth ?? 0)}</p>
        </section></div>`
    },
    embers() {
      const have = S.found(save)
      return `<p class="lead">Whoever carries an ember is stronger for it, and can let it out once a fight. Spend three in one fight and you can sing the Chorus.</p>
        ${Object.keys(embers)
          .map((k) => {
            const m = embers[k]
            if (!have.includes(k)) return '<div class="ember shut"><i></i><b>· · ·</b><span>Not found yet.</span></div>'
            return `<div class="ember" style="--fire:${m.color}"><i></i><b>${m.name}</b><span><b>${m.act}.</b> ${m.tip} <small>${boon(m)}</small></span><div>${save.party
              .map((id) => `<button data-do="carry" data-ember="${k}" data-id="${id}" data-k="carry-${k}-${id}" aria-pressed="${save.embers[k] === id}">${names[id]}</button>`)
              .join('')}</div></div>`
          })
          .join('')}`
    },
    formations() {
      const d = S.deckOf(save)
      return `<p class="lead">Paradigm deck. Shift with 1 to 6. Only roles this person has learned are listed.</p>
        <div class="plan head" style="--n:${save.party.length}"><span></span>${save.party.map((id) => `<b>${names[id]}</b>`).join('')}</div>
        ${deckEditorHtml(save, save.party, d, { nameOf: (id) => names[id], levelOf: (id) => S.levelIn(save, id), roleColor: (role) => roles[role].color })}`
    },
    bag() {
      const list = Object.keys(save.bag)
      return `<div class="split"><section><h3>Bag</h3>${
        list
          .map((k) => {
            const it = items[k]
            if (it.quest) return `<div class="row quest"><b>${it.name}${save.bag[k] > 1 ? ' ×' + save.bag[k] : ''}</b><span>${it.tip}</span></div>`
            if (k === 'candle') return `<div class="row"><b>${it.name} ×${save.bag[k]}</b><span>${it.tip}</span><div class="who">${save.party.map((id) => `<button data-do="use" data-item="${k}" data-id="${id}" data-k="use-${k}-${id}">${names[id]}</button>`).join('')}</div></div>`
            return `<button data-do="use" data-item="${k}" data-k="use-${k}" class="row"><b>${it.name} ×${save.bag[k]}</b><span>${it.tip}</span></button>`
          })
          .join('') || '<p class="fine">Lint.</p>'
      }</section><section><h3>Everyone</h3>${save.party
        .map((id) => {
          const p = S.fighter(save, id)
          return `<div class="stat"><b>${names[id]}</b>${bar(p.now / p.max, 'hp')}<span>${p.now}/${p.max}</span></div>`
        })
        .join('')}
        <button data-do="mend" data-k="mend" class="row" ${save.grace < S.MEND ? 'disabled' : ''}><b>Mend</b><span>${S.MEND} Grace. Heals everyone by 30%. You have ${save.grace}.</span></button></section></div>`
    },
    journal() {
      const [head, text] = ctx.goal
      const known = Object.keys(foes).filter((k) => save.seen[k])
      return `<div class="split"><section><h3>Now</h3><div class="row now"><b>${head}</b><span>${text}</span></div>
        <h3>Errands</h3>${ctx.errands.map(([name, done, hint, end]) => `<div class="row ${done ? 'done' : ''}"><b>${done ? '✓ ' : ''}${name}</b><span>${done ? end : hint}</span></div>`).join('') || '<p class="fine">Nobody has asked you for anything. Try listening.</p>'}</section>
        <section><h3>Creatures</h3>${known
          .map((k) => {
            const w = foes[k].phases[0].ward ?? foes[k].ward ?? {}
            const tag = (n, v) => (v > 1 ? `<em class="up">weak to ${n}</em>` : v < 1 ? `<em class="down">shrugs off ${n}</em>` : '')
            return `<div class="row"><b>${foes[k].name} <small>Lv ${foes[k].level} · beaten ${save.seen[k]}</small></b><span>${foes[k].note}</span>${tag('steel', w.physical ?? 1)}${tag('sparks', w.magic ?? 1)}</div>`
          })
          .join('') || '<p class="fine">Nothing beaten yet.</p>'}</section></div>`
    },
    system: () => `<div class="list"><button data-do="close" data-k="close2" data-first>Back to the game</button>
      <h3>Save backup</h3>
      <textarea data-save-json rows="4" aria-label="Save JSON">${saveDraft}</textarea>
      <button data-do="exportsave" data-k="export-save">Export save</button>
      <button data-do="importsave" data-k="import-save">Import save</button>
      ${saveNote ? `<p class="fine">${saveNote}</p>` : ''}
      <button data-do="options" data-k="options">Settings</button>
      <button data-do="restart" data-k="restart">Go back to the door<small>Puts every stone in this room back. Use it if you are stuck.</small></button>
      <button data-do="title" data-k="title">Save and quit to title</button></div>
      <p class="fine">The game saves by itself. You start again from the last door you came through.</p>`,
  }
  live(
    el,
    () => `<div class="panel wide"><header><nav class="tabs">${TAB_GROUPS.map(([group, keys]) => `<div class="tab-group ${group}">${keys
      .filter((k) => k !== 'formations' || save.party.length > 1)
      .map((k) => {
        const marks = hudBadges(save, { party: save.party, openSpecs: S.openSpecs, canAscend: S.canAscend })
        const count = k === 'bounties' ? marks.bounties : k === 'specs' || k === 'party' ? marks.specs : k === 'forge' ? marks.fuse : 0
        return `<button data-do="tab" data-tab="${k}" data-k="tab-${k}" aria-current="${tab === k}">${tabs[k]}${badgeHtml(count)}</button>`
      })
      .join('')}</div>`).join('')}</nav><button data-do="close" data-close data-k="close" aria-label="Close">×</button></header><div class="body tab-${tab}">${pages[tab]()}${note ? `<p class="note">${note}</p>` : ''}</div></div>`,
    {
      tab: (b) => {
        tab = lastTab = b.dataset.tab
        slot = null
        note = ''
      },
      stashfilter: (b) => {
        stashFilter = b.dataset.filter
      },
      stashsort: (b) => {
        stashSort = b.dataset.sort
      },
      upgradesonly: () => {
        upgradesOnly = !upgradesOnly
      },
      profile: () => {
        profileOpen = !profileOpen
      },
      who: (b) => {
        who = b.dataset.id
        slot = null
      },
      roster: (b) => {
        const id = b.dataset.id
        if (save.party.length < 3) return false
        if (save.party.includes(id)) {
          const spare = (save.met ?? []).find((other) => !save.party.includes(other))
          if (!spare) return false
          S.setParty(save, save.party.map((other) => (other === id ? spare : other)))
          who = spare
        } else if ((save.met ?? []).includes(id)) {
          const outgoing = save.party[save.party.length - 1]
          S.setParty(save, save.party.map((other) => (other === outgoing ? id : other)))
          who = id
        }
        ctx.changed()
        return 'effect'
      },
      vow: (b) => {
        save.vows[who][b.dataset.n] = +b.dataset.pick
        ctx.changed()
        return 'effect'
      },
      slot: (b) => {
        slot = b.dataset.slot
      },
      wear: (b) => {
        const ok = S.wear(save, who, slot, b.dataset.item ?? null)
        ctx.changed()
        return ok ? 'effect' : false
      },
      wearloot: (b) => {
        const lootSlot = String(slot ?? '').startsWith('loot-') ? slot.slice(5) : null
        const ok = lootSlot && S.wearLoot(save, who, lootSlot, b.dataset.item ?? null)
        ctx.changed()
        return ok ? 'effect' : false
      },
      spec: (b) => {
        const taken = save.specs[who] ?? []
        if (taken.includes(b.dataset.node)) return false
        const ok = S.spendSpec(save, who, b.dataset.node)
        ctx.changed()
        return ok ? 'effect' : false
      },
      respec: () => {
        S.resetSpecs(save, who)
        ctx.changed()
        return 'effect'
      },
      specpreset: (b) => {
        save.specs[who] = allocateSpecs(who, S.levelIn(save, who), save.ascend?.[who] ?? 0, b.dataset.preset)
        ctx.changed()
        return 'effect'
      },
      socket: (b) => {
        const ok = S.socketEmber(save, who, b.dataset.ember ?? null)
        ctx.changed()
        return ok ? 'ember' : false
      },
      reroll: (b) => {
        const ok = S.rerollLoot(save, b.dataset.item, (save.lootSeq ?? 1) * 17 + save.coins)
        note = ok ? '' : 'Not enough coins or shards.'
        if (ok) play('clink')
        ctx.changed()
        return ok ? 'coin' : false
      },
      lockaffix: (b) => {
        const ok = S.lockAffix(save, b.dataset.item, +b.dataset.affix)
        ctx.changed()
        return ok ? 'ui' : false
      },
      temper: (b) => {
        const ok = S.temperLoot(save, b.dataset.item)
        note = ok ? '' : 'Not enough shards, or this piece is already +5.'
        if (ok) play('clink')
        ctx.changed()
        return ok ? 'coin' : false
      },
      convert: (b) => {
        const ok = S.convertLoot(save, b.dataset.item, b.dataset.slot)
        note = ok ? '' : 'Need a set token, or a spare unlocked piece of the same set plus coins and shards. Take the piece off first.'
        ctx.changed()
        return ok ? 'coin' : false
      },
      exportbuild: () => {
        buildDraft = exportBuildCode(save)
        navigator.clipboard?.writeText(buildDraft)?.catch?.(() => {})
        buildNote = 'SL1 code ready to copy.'
      },
      copybuildurl: () => {
        buildDraft = exportBuildCode(save)
        const link = buildShareUrl(buildDraft, location.href)
        navigator.clipboard?.writeText(link)?.catch?.(() => {})
        buildNote = 'Build URL ready to copy.'
      },
      copysummary: () => {
        buildDraft = buildTextSummary(save, S.fighter, dummyReport, (id) => names[id])
        navigator.clipboard?.writeText(buildDraft)?.catch?.(() => {})
        buildNote = 'Build summary ready to copy.'
      },
      previewbuild: () => {
        buildDraft = el.querySelector('[data-build-code]')?.value ?? buildDraft
        const preview = previewBuildCode(buildDraft.trim())
        buildNote = preview ? `Party ${preview.party.join(', ')} · ${preview.specs} specs · ${preview.loot} items · ${preview.decks} decks.` : 'That build code is not valid.'
      },
      importbuild: () => {
        buildDraft = el.querySelector('[data-build-code]')?.value ?? buildDraft
        const result = importBuildCode(save, buildDraft.trim(), {
          playtest: isPlaytest(),
          levelOf: (id) => S.levelIn(save, id),
          stacksOf: (id) => save.ascend?.[id] ?? 0,
        })
        buildNote = result.ok ? 'Build imported.' : result.reason
        ctx.changed()
        return result.ok ? 'effect' : false
      },
      exportsave: () => {
        saveDraft = exportSaveJson(save)
        saveNote = 'Save JSON ready to copy.'
      },
      importsave: () => {
        saveDraft = el.querySelector('[data-save-json]')?.value ?? saveDraft
        const restored = importSaveJson(saveDraft, (text) => restoreRpg(text, maps))
        if (!restored) {
          saveNote = 'That save JSON is not valid.'
          return false
        }
        for (const key of Object.keys(save)) delete save[key]
        Object.assign(save, restored)
        saveNote = 'Save restored.'
        ctx.changed()
        return 'effect'
      },
      codextab: (b) => {
        codexTab = b.dataset.tab
      },
      codexdepth: (b) => {
        codexDepth = +b.dataset.depth
      },
      targetfarm: (b) => {
        ctx.farmBoss?.(+b.dataset.stop)
        return 'gone'
      },
      pinhunt: (b) => {
        const next = pinHunt(save, b.dataset.kind, b.dataset.id)
        save.pinnedHunt = next.pinnedHunt
        ctx.changed()
        return 'effect'
      },
      banter: () => {
        const current = nextBanter(save)
        if (current) markBanter(save, current.id)
        ctx.changed()
      },
      optimize: (b) => {
        optimizeGoal = b.dataset.goal || optimizeGoal
        optimizePreview = previewOptimize(save, who, optimizeGoal, S.fighter)
      },
      applyoptimize: () => {
        if (!optimizePreview) return false
        const next = applyOptimize(save, who, optimizePreview.pick)
        save.wornLoot = next.wornLoot
        optimizePreview = null
        ctx.changed()
        return 'effect'
      },
      craftmythic: () => {
        const made = craftUndiscoveredMythic(save, { seed: (save.lootSeq ?? 1) * 23 + (save.shards ?? 0) })
        if (made.ok && made.item) {
          const locked = lockHuntDrop(save, made.item)
          save.loot = locked.save.loot
          made.item = locked.item
          relicPull = made.item.id
        }
        relicNote = made.ok ? made.text + (made.item ? itemMarks(made.item).html : '') + (made.item && huntMatch(save, made.item) ? ' · HUNT TARGET FOUND' : '') : made.reason
        ctx.changed()
        return made.ok ? 'coin' : false
      },
      buyrelic: (b) => {
        const bought = buyShop(save, b.dataset.ware, {
          depth: save.depth ?? 0,
          terrace: save.climbAt?.[0] ?? 1,
          seed: (save.lootSeq ?? 1) * 19 + (save.coins ?? 0),
        })
        if (bought.ok && bought.item) {
          const locked = lockHuntDrop(save, bought.item)
          save.loot = locked.save.loot
          bought.item = locked.item
          relicPull = bought.item.id
        } else if (bought.ok) {
          relicPull = null
        }
        relicNote = bought.ok ? bought.text + (bought.item ? itemMarks(bought.item).html : '') + (bought.item && huntMatch(save, bought.item) ? ' · HUNT TARGET FOUND' : '') : bought.reason
        ctx.changed()
        return bought.ok ? 'coin' : false
      },
      shopequip: (b) => {
        const item = (save.loot ?? []).find((piece) => piece.id === b.dataset.item)
        const ok = item && b.dataset.who && S.wearLoot(save, b.dataset.who, item.slot, item.id)
        ctx.changed()
        return ok ? 'effect' : false
      },
      shoplock: (b) => {
        const ok = S.lockLoot(save, b.dataset.item)
        ctx.changed()
        return ok ? 'ui' : false
      },
      shopsalvage: (b) => {
        const item = (save.loot ?? []).find((piece) => piece.id === b.dataset.item)
        if (!allowSalvage(item)) return false
        const ok = S.salvageLoot(save, b.dataset.item)
        if (ok && relicPull === b.dataset.item) relicPull = null
        ctx.changed()
        return ok ? 'coin' : false
      },
      claimrequest: (b) => {
        const ok = claimRequest(save, b.dataset.request)
        note = ok ? save.requests.thanks : 'That request is not finished.'
        ctx.changed()
        return ok ? 'coin' : false
      },
      claim: (b) => {
        const ok = S.claimContract(save, b.dataset.bounty, (save.lootSeq ?? 1) * 13 + (save.coins ?? 0))
        if (ok) noteSession({ bounties: 1 })
        note = ok ? 'Contract paid.' : 'That contract is not finished.'
        ctx.changed()
        return ok ? 'coin' : false
      },
      upgrade: (b) => {
        const ok = S.upgradeLoot(save, b.dataset.item, (save.lootSeq ?? 1) * 31 + save.shards)
        note = ok ? '' : 'Not enough coins or shards, or the piece is already at the top.'
        ctx.changed()
        return ok ? 'coin' : false
      },
      autosalvage: (b) => {
        keep('autoSalvage', b.dataset.filter)
      },
      setrune: (b) => {
        const ok = socketRune(save, b.dataset.item, +b.dataset.slot, b.dataset.rune)
        ctx.changed()
        return ok ? 'effect' : false
      },
      pullrune: (b) => {
        const ok = unsocketRune(save, b.dataset.item, +b.dataset.slot)
        ctx.changed()
        return ok ? 'effect' : false
      },
      fuse: (b) => {
        const ok = fuseRunes(save, b.dataset.rune)
        ctx.changed()
        return ok ? 'effect' : false
      },
      fuseall: () => {
        const n = fuseAllReady(save)
        ctx.changed()
        return n ? 'effect' : false
      },
      runefilter: (b) => {
        const key = b.dataset.runeType
        runeTypeFilter = runeTypeFilter === key ? null : key
      },
      autosocket: () => {
        const n = autoSocketBest(save, who)
        ctx.changed()
        return n ? 'effect' : false
      },
      imprint: (b) => {
        const ok = S.imprintLoot(save, b.dataset.item, b.dataset.imprint)
        note = ok ? '' : 'Temper this piece to +5, and keep enough coins and shards.'
        ctx.changed()
        return ok ? 'coin' : false
      },
      tempermax: (b) => {
        const n = S.temperLootMax(save, b.dataset.item)
        note = n ? '' : 'Not enough shards, or this piece is already +5.'
        if (n) play('clink')
        ctx.changed()
        return n ? 'coin' : false
      },
      salvage: (b) => {
        const item = (save.loot ?? []).find((piece) => piece.id === b.dataset.item)
        if (!allowSalvage(item)) return false
        const ok = S.salvageLoot(save, b.dataset.item)
        note = ok ? '' : 'Take it off or unlock it before salvaging.'
        ctx.changed()
        return ok ? 'coin' : false
      },
      lock: (b) => {
        const ok = S.lockLoot(save, b.dataset.item)
        ctx.changed()
        return ok ? 'ui' : false
      },
      inspect: (b) => {
        inspect = b.dataset.item
      },
      bulk: (b) => {
        const plan = bulkSalvagePlan(save, b.dataset.rarity)
        const got = S.bulkSalvage(save, b.dataset.rarity)
        note = got.count ? `Salvaged ${got.count} · +${got.shards} shards.` : 'Nothing unlocked and spare in that rarity.'
        ctx.changed()
        return plan.count ? 'coin' : false
      },
      salvagedown: () => {
        const plan = salvageDowngradePlan(save, S.fighter)
        if (!plan.count) return false
        if (settings.confirmSalvage && plan.items.some((item) => item.rarity === 'rare') && !confirm(`Salvage ${plan.items.filter((item) => item.rarity === 'rare').length} Rare downgrade(s)?`)) return false
        const next = applySalvageDowngrades(save, S.fighter)
        save.loot = next.loot
        save.shards = next.shards
        note = `Salvaged ${plan.count} · +${plan.shards} shards.`
        ctx.changed()
        return 'coin'
      },
      saveloadout: (b) => {
        const name = prompt('Name this loadout', save.loadouts?.[who]?.[+b.dataset.slot]?.name || names[who] + ' build')
        if (name == null) return false
        const ok = S.saveLoadout(save, who, +b.dataset.slot, name)
        ctx.changed()
        return ok ? 'effect' : false
      },
      loadloadout: (b) => {
        const ok = S.loadLoadout(save, who, +b.dataset.slot)
        dummyReport = null
        ctx.changed()
        return ok ? 'effect' : false
      },
      savecomp: (b) => {
        const slot = +b.dataset.slot
        const comps = validComps(save.comps)
        const name = prompt('Name this party comp', comps[slot]?.name || COMP_NAMES[slot])
        if (name == null) return false
        comps[slot] = snapshotComp(save, name)
        save.comps = comps
        ctx.changed()
        return 'effect'
      },
      loadcomp: (b) => {
        const pack = validComps(save.comps)[+b.dataset.slot]
        const ok = applyComp(save, pack, { known: save.met ?? save.party, levelOf: (id) => S.levelIn(save, id), people: save.met ?? save.party })
        dummyReport = null
        ctx.changed()
        return ok ? 'effect' : false
      },
      namecomp: (b) => {
        const slot = +b.dataset.slot
        save.comps = validComps(save.comps)
        if (!save.comps[slot]) return false
        const name = prompt('Rename party comp', save.comps[slot].name)
        if (name == null) return false
        save.comps[slot] = { ...save.comps[slot], name: name.trim().slice(0, 24) || save.comps[slot].name }
        ctx.changed()
        return 'ui'
      },
      nameloadout: (b) => {
        const pack = save.loadouts?.[who]?.[+b.dataset.slot]
        const name = prompt('Rename loadout', pack?.name || '')
        if (name == null) return false
        const ok = S.nameLoadout(save, who, +b.dataset.slot, name)
        ctx.changed()
        return ok ? 'ui' : false
      },
      dummytime: (b) => {
        dummySec = +b.dataset.sec
      },
      dummydepth: (b) => {
        dummyDepth = +b.dataset.depth
      },
      dummyprofile: (b) => {
        dummyProfile = DUMMY_PROFILES.some(([key]) => key === b.dataset.profile) ? b.dataset.profile : 'standard'
        dummyReport = null
      },
      pinbaseline: () => {
        if (dummyReport) dummyBaseline = dummyReport
      },
      shootout: () => {
        dummyCompShootout = null
        dummyShootout = shootoutRows(save, {
          seconds: dummySec,
          depth: dummyDepth,
          run: (next, opts) => dummyFromWorld(next, { ...opts, useSurge: dummySurge, profile: dummyProfile }),
          applySlot: (next, who, slot) => {
            S.loadLoadout(next, who, slot)
            return next
          },
        })
      },
      compshootout: () => {
        dummyShootout = null
        dummyCompShootout = compShootoutRows(save, {
          seconds: dummySec,
          depth: dummyDepth,
          run: (next, opts) => dummyFromWorld(next, { ...opts, useSurge: dummySurge, profile: dummyProfile }),
          applyComp: (next, pack) => applyComp(next, pack, { known: save.met ?? save.party, levelOf: (id) => S.levelIn(save, id), people: save.met ?? save.party }),
        })
      },
      resetsession: () => resetSession(),
      dummysurge: () => {
        dummySurge = !dummySurge
      },
      dummyrun: () => {
        dummyReport = dummyFromWorld(save, { seconds: dummySec, depth: dummyDepth, useSurge: dummySurge, profile: dummyProfile })
        noteMastery(save, { dummyDps: dummyReport.dps ?? 0 })
        Object.assign(save, noteHall(save, { dummyDps: dummyReport.dps ?? 0 }))
        ctx.changed()
        noteDummy(save)
        ctx.changed()
        return 'effect'
      },
      depth: (b) => {
        const ok = S.setDepth(save, +b.dataset.depth, { force: isPlaytest() })
        ctx.changed()
        return ok ? 'ui' : false
      },
      ascend: () => {
        const ok = S.ascend(save, who)
        ctx.changed()
        return ok ? 'effect' : false
      },
      carry: (b) => {
        save.embers[b.dataset.ember] = b.dataset.id
        ctx.changed()
        return 'ember'
      },
      pick: (b) => {
        const d = S.deckOf(save)
        const row = +b.dataset.row
        if (b.dataset.deckName != null || b.hasAttribute('data-deck-name')) {
          d[row] = { ...d[row], name: cleanDeckName(b.value, d[row].name), custom: true }
        } else {
          d[row].roles[+b.dataset.col] = b.value
          if (!d[row].custom) d[row].name = paradigmName(d[row].roles)
        }
        S.keepDeck(save, d)
      },
      decktemplate: (b) => {
        const deck = templateDeck(save.party, (id) => S.levelIn(save, id), b.dataset.template)
        S.keepDeck(save, deck)
        ctx.changed()
      },
      deckstart: (b) => {
        save.deckStart ??= {}
        save.deckStart[save.party.join('-')] = +b.dataset.start
        ctx.changed()
      },
      autoname: (b) => {
        const d = S.deckOf(save)
        const row = +b.dataset.row
        d[row] = { ...d[row], name: paradigmName(d[row].roles), custom: false }
        S.keepDeck(save, d)
        ctx.changed()
      },
      deckdefaults: () => {
        S.keepDeck(save, defaultDeck(save.party))
        save.deckStart ??= {}
        save.deckStart[save.party.join('-')] = 0
        ctx.changed()
      },
      defaults: () => S.keepDeck(save, defaultDeck(save.party)),
      use: (b) => {
        const ok = S.use(save, b.dataset.item, b.dataset.id)
        note = ok ? '' : 'Nobody needs that right now.'
        ctx.changed()
        return ok ? 'heal' : false
      },
      mend: () => {
        const ok = S.mend(save)
        note = ok ? '' : 'Nobody is hurt.'
        ctx.changed()
        return ok ? 'heal' : false
      },
      options: () => (ctx.options(), 'gone'),
      title: () => (ctx.title(), 'gone'),
      restart: () => (ctx.restart(), 'gone'),
      close: () => (ctx.close(), 'gone'),
    },
    faces,
  )
}
export function shopMenu(el, ctx) {
  const { save, names, faces } = ctx
  let side = 'buy'
  const fits = (k) => {
    const g = gear[k]
    if (!g) return ''
    return save.party
      .filter((id) => S.canWear(id, k))
      .map((id) => {
        const a = S.fighter(save, id),
          b = S.fighter(save, id, { ...save.worn[id], [g.slot]: k })
        const n = Math.round(((b.max * b.attack * b.charge) / (a.max * a.attack * a.charge) - 1) * 100)
        return `<em class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}">${names[id]} ${save.worn[id][g.slot] === k ? 'has it on' : (n > 0 ? '+' : '') + n + '%'}</em>`
      })
      .join('')
  }
  const row = (k, price, act, can) => {
    const it = items[k] ?? gear[k]
    const have = (save.bag[k] ?? 0) + (save.trunk[k] ?? 0)
    return `<button data-do="${act}" data-item="${k}" data-k="${act}-${k}" class="row ware" ${can ? '' : 'data-poor'}><b>${it.name}${have ? ` <small>have ${have}</small>` : ''}</b><strong>${price}</strong><span>${gear[k] ? boon(it) : it.tip}</span>${act === 'buy' ? fits(k) : ''}</button>`
  }
  live(
    el,
    () => {
      const wares = [...shop.items, ...shop.gear.filter((k) => !gear[k].who || save.party.includes(gear[k].who))]
      const mine = Object.keys(save.trunk)
      return `<div class="panel wide"><header><nav class="tabs"><button data-do="side" data-side="buy" data-k="buy" aria-current="${side === 'buy'}">Buy</button><button data-do="side" data-side="sell" data-k="sell" aria-current="${side === 'sell'}">Sell</button></nav><span class="coins">${save.coins} coins</span><button data-do="close" data-close data-k="close" aria-label="Close">×</button></header>
      <div class="body shop">${
        side === 'buy' ? wares.map((k) => row(k, S.priceOf(k), 'buy', save.coins >= S.priceOf(k))).join('') : mine.map((k) => row(k, S.worthOf(k), 'sell', true)).join('') || '<p class="fine">Nothing spare. Take something off first.</p>'
      }</div></div>`
    },
    {
      side: (b) => {
        side = b.dataset.side
      },
      buy: (b) => {
        const ok = S.buy(save, b.dataset.item)
        ctx.changed()
        return ok ? 'coin' : false
      },
      sell: (b) => {
        const ok = S.sell(save, b.dataset.item)
        ctx.changed()
        return ok ? 'coin' : false
      },
      close: () => (ctx.close(), 'gone'),
    },
    faces,
  )
}
