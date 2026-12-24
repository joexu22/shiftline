// Spawn 7 fight driver. No page shell: schema fields, step, mesh, WGSL bars.
import { createSpawnSession } from '../src/spawn-adapter.js'

export const schema = {
  partyCount: 'u8',
  p0Hp: 'f32',
  p0Max: 'f32',
  p0Atb: 'f32',
  p0Role: 'u8',
  p1Hp: 'f32',
  p1Max: 'f32',
  p1Atb: 'f32',
  p1Role: 'u8',
  p2Hp: 'f32',
  p2Max: 'f32',
  p2Atb: 'f32',
  p2Role: 'u8',
  enemyHp: 'f32',
  enemyMax: 'f32',
  enemyStagger: 'f32',
  enemyChain: 'f32',
  enemyPhase: 'u8',
  dangerCast: 'u8',
  surge: 'f32',
  paradigm: 'u8',
  dps: 'f32',
  gradeScore: 'u8',
  elapsed: 'f32',
  status: 'u8',
  paused: 'u8',
  sharedCharge: 'f32',
}

export const starts = {
  partyCount: 3,
  p0Hp: 1,
  p0Max: 1,
  p0Atb: 0,
  p0Role: 0,
  p1Hp: 1,
  p1Max: 1,
  p1Atb: 0,
  p1Role: 0,
  p2Hp: 1,
  p2Max: 1,
  p2Atb: 0,
  p2Role: 0,
  enemyHp: 1,
  enemyMax: 1,
  enemyStagger: 0,
  enemyChain: 100,
  enemyPhase: 0,
  dangerCast: 0,
  surge: 0,
  paradigm: 1,
  dps: 0,
  gradeScore: 0,
  elapsed: 0,
  status: 0,
  paused: 0,
  sharedCharge: 0,
}

let session = null

function writeFields(t, state) {
  const a = t.arena
  a.partyCount = state.partyCount
  a.p0Hp = state.p0Hp
  a.p0Max = state.p0Max
  a.p0Atb = state.p0Atb
  a.p0Role = state.p0Role
  a.p1Hp = state.p1Hp
  a.p1Max = state.p1Max
  a.p1Atb = state.p1Atb
  a.p1Role = state.p1Role
  a.p2Hp = state.p2Hp
  a.p2Max = state.p2Max
  a.p2Atb = state.p2Atb
  a.p2Role = state.p2Role
  a.enemyHp = state.enemyHp
  a.enemyMax = state.enemyMax
  a.enemyStagger = state.enemyStagger
  a.enemyChain = state.enemyChain
  a.enemyPhase = state.enemyPhase
  a.dangerCast = state.dangerCast
  a.surge = state.surge
  a.paradigm = state.paradigm
  a.dps = state.dps
  a.gradeScore = state.gradeScore
  a.elapsed = state.elapsed
  a.status = state.status
  a.paused = state.paused
}

function readInputs() {
  const inputs = {}
  if (typeof input !== 'undefined') {
    for (let n = 1; n <= 6; n++) {
      const button = input['p' + n] ?? input['digit' + n]
      if (button?.pressed) inputs.paradigm = n
    }
    if (input.pause?.pressed) inputs.pause = true
    if (input.surge?.pressed) inputs.surge = true
    if (input.restart?.pressed) inputs.restart = true
    if (input.next?.pressed) inputs.nextBoss = true
  }
  return inputs
}

export function step(t, dt) {
  if (!session) session = createSpawnSession({ boss: 'trial', depth: 0, seed: 1 })
  const inputs = readInputs()
  // Co-op: every player can add to the shared surge charge with +=.
  if (typeof pointer !== 'undefined' && pointer.down) {
    t.arena.sharedCharge += dt * 12
    inputs.allySurge = dt * 12
  }
  session.step(dt, inputs)
  writeFields(t, session.getRenderState())
}

export const vertexCount = 6

export function mesh(m) {
  m.vertex(-0.5, -0.5, 0)
  m.vertex(0.5, -0.5, 0)
  m.vertex(0.5, 0.5, 0)
  m.vertex(-0.5, -0.5, 0)
  m.vertex(0.5, 0.5, 0)
  m.vertex(-0.5, 0.5, 0)
}

export const shader = `
fn fragment(c: VertexOutput) -> vec4f {
  let uv = c.uv;
  let hp = clamp(arena_enemyHp(c.thing) / max(arena_enemyMax(c.thing), 1.0), 0.0, 1.0);
  let stagger = clamp(arena_enemyStagger(c.thing) / 9.0, 0.0, 1.0);
  let surge = clamp(arena_surge(c.thing) / 100.0, 0.0, 1.0);
  let p0 = clamp(arena_p0Hp(c.thing) / max(arena_p0Max(c.thing), 1.0), 0.0, 1.0);
  var color = vec3f(0.07, 0.08, 0.11);
  if (uv.y > 0.86 && uv.y < 0.94) {
    color = vec3f(0.18, 0.12, 0.12);
    if (uv.x < hp) { color = vec3f(0.86, 0.28, 0.24); }
  } else if (uv.y > 0.78 && uv.y < 0.84) {
    color = vec3f(0.12, 0.14, 0.18);
    if (uv.x < stagger) { color = vec3f(0.95, 0.78, 0.28); }
  } else if (uv.y > 0.70 && uv.y < 0.76) {
    color = vec3f(0.10, 0.14, 0.16);
    if (uv.x < surge) { color = vec3f(0.35, 0.82, 0.92); }
  } else if (uv.y > 0.08 && uv.y < 0.14) {
    color = vec3f(0.12, 0.16, 0.14);
    if (uv.x < p0) { color = vec3f(0.42, 0.82, 0.55); }
  }
  if (arena_dangerCast(c.thing) > 0.5 && uv.y > 0.94) {
    color = vec3f(0.95, 0.35, 0.22);
  }
  return vec4f(color, 1.0);
}
`
