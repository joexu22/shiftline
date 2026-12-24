// Relic shop coin sink. Rolls use the same loot tables as fight drops.
import { BAG, describeItem, rarityOdds, rollItem } from './loot.js'
import { addRune, rollRune, runeName } from './runes.js'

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
  const seq = save.lootSeq ?? 1
  save.lootSeq = seq + 1
  const rolled = rollItem({ seed, id: `loot-${seq}`, slot: item.slot, ilvl: 4 + terrace, depth })
  save.loot = [...(save.loot ?? []), rolled]
  return { ok: true, item: rolled, text: `${rolled.name} · ${rolled.rarity} · ${describeItem(rolled)}` }
}
