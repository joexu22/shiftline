// OffscreenCanvas HUD helper. Draws Shiftline bars from a render snapshot.
// Spawn 7 has no page shell; this paints a texture the canvas can show.

export function makeHudCanvas(width = 960, height = 540) {
  if (typeof OffscreenCanvas === 'undefined') return null
  return new OffscreenCanvas(width, height)
}

function bar(ctx, x, y, w, h, ratio, fill, back) {
  ctx.fillStyle = back
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = fill
  ctx.fillRect(x, y, Math.max(0, Math.min(1, ratio)) * w, h)
}

export function paintHud(canvas, state) {
  if (!canvas || !state) return canvas
  const ctx = canvas.getContext('2d')
  const w = canvas.width
  const h = canvas.height
  ctx.fillStyle = '#10141c'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#e8e0c8'
  ctx.font = '20px sans-serif'
  ctx.fillText(state.enemyName ?? 'Shiftline', 24, 36)
  ctx.fillText((state.paradigmName ?? '') + '  ·  ' + (state.statusText ?? ''), 24, 64)
  bar(ctx, 24, 84, w - 48, 18, (state.enemyHp ?? 0) / Math.max(1, state.enemyMax ?? 1), '#d9483c', '#2a1c1c')
  bar(ctx, 24, 110, w - 48, 12, (state.enemyStagger ?? 0) / 9, '#e6c15a', '#2a2618')
  bar(ctx, 24, 130, w - 48, 12, (state.surge ?? 0) / 100, '#59d0e6', '#182428')
  const party = state.party ?? []
  party.forEach((p, i) => {
    const y = 170 + i * 56
    ctx.fillStyle = '#e8e0c8'
    ctx.fillText((p.name ?? 'Ally') + '  ' + (p.role ?? ''), 24, y)
    bar(ctx, 24, y + 8, 360, 12, (p.hp ?? 0) / Math.max(1, p.max ?? 1), '#6dce86', '#1a261c')
    bar(ctx, 400, y + 8, 240, 12, (p.atb ?? 0) / Math.max(1, p.slots ?? 3), '#6aa7ff', '#18202c')
  })
  ctx.fillStyle = '#c9c4bb'
  ctx.fillText('DPS ' + (state.dps ?? 0) + '   t ' + (state.elapsed ?? 0).toFixed(1) + 's   grade ' + (state.grade || '—'), 24, h - 28)
  if (state.dangerCast) {
    ctx.fillStyle = '#ff7a55'
    ctx.fillText('Danger cast: ' + (state.dangerCastName || 'marked'), 24, h - 56)
  }
  return canvas
}

export function step() {
  // HUD is painted from arena fields; this tool stays present so the folder lists it.
}
