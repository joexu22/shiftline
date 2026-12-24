// Saltfoot station jumps. Walking and NPC talk stay available.
export const TOWN_STATIONS = [
  { id: 'camp', label: 'Camp', tab: 'camp' },
  { id: 'forge', label: 'Forge', tab: 'forge' },
  { id: 'relics', label: 'Relic Shop', tab: 'relics' },
  { id: 'bounties', label: 'Bounties', tab: 'bounties' },
  { id: 'stair', label: 'Climb Stair', climb: true },
]

export function stationTarget(id, save = {}) {
  const station = TOWN_STATIONS.find((row) => row.id === id)
  if (!station) return null
  if (station.tab) return { kind: 'menu', tab: station.tab }
  if (station.climb) {
    if (save.flags?.stair) return { kind: 'climb' }
    return { kind: 'warp', map: 'town', at: [19, 4], face: 'up' }
  }
  return null
}

export function stationsHtml() {
  return `<nav class="stations" aria-label="Town Stations">${TOWN_STATIONS.map((row) => `<button type="button" data-station="${row.id}">${row.label}</button>`).join('')}<button type="button" data-jump-open>Jump</button></nav>`
}
