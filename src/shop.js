// Relic shop coin sink. Rolls use the same loot tables as fight drops.
import { BAG, RARITY, UNIQUES, describeItem, rarityOdds, rollItem } from './loot.js'
import { addRune, rollRune, runeName, socketCount } from './runes.js'
import { bestWearer } from './quickloot.js'
import { gearPowerDelta } from './pwr.js'
import { huntMatch } from './hunt.js'
import { itemMarks } from './identity.js'

export const SHOP = {
  pouch: { name: 'Shard Pouch', coins: 36, shards: 2, tip: 'Two salvage shards for the Forge.' },
  token: { name: 'Set Token', coins: 90, tip: 'Converts a set piece to another slot.' },
  weapon: { name: 'Mystery Weapon', coins: 64, slot: 'weapon' },
  armor: { name: 'Mystery Armor', coins: 64, slot: 'armor' },
  relic: { name: 'Mystery Charm', coins: 64, slot: 'relic' },
  runepouch: { name: 'Rune Pouch', coins: 48, tip: 'One Minor Ember Rune.' },
}

export function shopCost(key, { depth = 0, terrace = 0 } = {}) {
  const item = SHOP[key]
  if (!item) return null
  if (!item.slot) return item.coins
  return item.coins + depth * 8 + terrace * 6
}

export function oddsTip(depth = 0) {
  const odds = rarityOdds(depth, false)
  return Object.entries(odds)
    .map(([key, n]) => `${key} ${Math.round(n * 100)}%`)
    .join(' · ')
}

export function buyShop(save, key, { depth = save.depth ?? 0, terrace = 0, seed = 1 } = {}) {
  const item = SHOP[key]
  const cost = shopCost(key, { depth, terrace })
  if (!item || cost == null) return { ok: false, reason: 'Unknown ware.' }
  if ((save.coins ?? 0) < cost) return { ok: false, reason: 'Not enough coins.' }
  if (item.slot && (save.loot?.length ?? 0) >= BAG) return { ok: false, reason: 'The bag is full.' }
  save.coins -= cost
  if (key === 'pouch') {
    save.shards = (save.shards ?? 0) + item.shards
    return { ok: true, text: `Bought ${item.name}. +${item.shards} shards.` }
  }
  if (key === 'token') {
    save.setTokens = (save.setTokens ?? 0) + 1
    return { ok: true, text: `Bought ${item.name}.` }
  }
  if (key === 'runepouch') {
    const rune = rollRune({ seed, depth, boss: false })
    addRune(save, rune)
    return { ok: true, text: `Bought ${item.name}. ${runeName(rune)}.` }
  }
  const pity = Math.max(0, Math.min(4, save.mythicPity | 0))
  const forceMythic = pity >= 4
  const seq = save.lootSeq ?? 1
  save.lootSeq = seq + 1
  const rolled = rollItem({ seed, id: `loot-${seq}`, slot: item.slot, ilvl: 4 + terrace, depth, rarity: forceMythic ? 'mythic' : undefined })
  save.loot = [...(save.loot ?? []), rolled]
  save.mythicPity = rolled.rarity === 'mythic' ? 0 : pity + 1
  const pityNote = forceMythic ? ' Pity guarantee.' : ` Pity ${save.mythicPity}/5.`
  return { ok: true, item: rolled, text: `${rolled.name} · ${rolled.rarity} · ${describeItem(rolled)}${pityNote}` }
}

export const MYTHIC_CRAFT = { shards: 16, tokens: 1 }

export function undiscoveredUnique(save) {
  const owned = new Set((save.loot ?? []).map((item) => item.unique).filter(Boolean))
  return Object.keys(UNIQUES).find((key) => !owned.has(key)) ?? null
}

export function craftUndiscoveredMythic(save, { seed = 1 } = {}) {
  if ((save.loot?.length ?? 0) >= BAG) return { ok: false, reason: 'The bag is full.' }
  if ((save.shards ?? 0) < MYTHIC_CRAFT.shards || (save.setTokens ?? 0) < MYTHIC_CRAFT.tokens) {
    return { ok: false, reason: 'Need 16 shards and 1 set token.' }
  }
  const unique = undiscoveredUnique(save)
  save.shards -= MYTHIC_CRAFT.shards
  save.setTokens -= MYTHIC_CRAFT.tokens
  const seq = save.lootSeq ?? 1
  save.lootSeq = seq + 1
  const rolled = rollItem({
    seed,
    id: `loot-${seq}`,
    slot: 'weapon',
    rarity: 'mythic',
    ilvl: 8,
    unique: unique ?? undefined,
  })
  save.loot = [...(save.loot ?? []), rolled]
  const label = unique ? 'Undiscovered Mythic' : 'Mythic, Codex already complete'
  return { ok: true, item: rolled, text: `${label}: ${rolled.name} · ${describeItem(rolled)}` }
}

export function pityLine(save) {
  const pity = Math.max(0, Math.min(4, save.mythicPity | 0))
  return `Mythic pity ${pity}/5. The fifth Mystery Relic roll is a Mythic.`
}

export function shopBestUpgrade(save, item, fighterOf, nameOf = (id) => id) {
  if (!item?.slot || !fighterOf) return null
  const pick = bestWearer(save, item, fighterOf)
  if (!pick) return null
  const pwr = gearPowerDelta(save, pick.id, item, fighterOf)
  const name = nameOf(pick.id)
  const amount = pwr?.kind === 'new' ? 'NEW' : pwr?.label ?? 'no change'
  const worn = Object.values(save.wornLoot ?? {}).some((piece) => Object.values(piece ?? {}).includes(item.id))
  return {
    id: pick.id,
    name,
    upgrade: !!pick.upgrade && !worn,
    worn,
    pwr,
    label: worn ? 'Equipped' : pick.upgrade ? `Best Upgrade: ${name} ${amount}` : 'Best Upgrade: none',
  }
}

export function shopPullHtml(save, item, fighterOf, nameOf = (id) => id) {
  if (!item?.slot) return ''
  const rec = shopBestUpgrade(save, item, fighterOf, nameOf)
  const sockets = socketCount(item)
  const hunt = huntMatch(save, item) ? '<span class="hunt-found">HUNT TARGET FOUND</span>' : ''
  const who = rec?.id ?? ''
  const equipLabel = rec?.worn ? 'Equipped' : rec?.name ? `Equip on ${rec.name}` : 'Equip'
  return `<div class="loot-card shop-pull ${itemMarks(item).className}">${hunt}${itemMarks(item).html}<b style="color:${RARITY[item.rarity].color}">${item.name}</b>
    <span>${RARITY[item.rarity].name} · ${sockets} socket${sockets === 1 ? '' : 's'}</span>
    ${rec ? `<span class="shop-upgrade">${rec.label}</span>` : ''}
    <button data-do="shopequip" data-item="${item.id}" data-who="${who}" ${rec?.upgrade ? '' : 'disabled'}>${equipLabel}</button>
    <button data-do="shoplock" data-item="${item.id}">${item.locked ? 'Unlock' : 'Lock'}</button>
    <button data-do="shopsalvage" data-item="${item.id}" ${item.locked || rec?.worn ? 'disabled' : ''}>Salvage</button></div>`
}
