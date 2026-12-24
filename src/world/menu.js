// The panels: party, gear, embers, bag, formations, journal, and Hask's counter.
import { roles } from '../content.js'
import { total, CAP } from '../growth.js'
import { defaultDeck } from '../campaign.js'
import * as S from './state.js'
import { items, gear, slots, embers, vows, vowLevels, foes, shop } from './data.js'
import { play } from '../sfx.js'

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
const tabs = { party: 'Party', gear: 'Gear', embers: 'Embers', formations: 'Plans', bag: 'Bag', journal: 'Journal', system: 'System' }

// Draws, listens, and draws again, putting the highlight back where it was.
function live(el, render, on, keep = null) {
  const paint = () => {
    const was = el.contains(document.activeElement) ? document.activeElement.dataset.k : null
    const top = el.querySelector('.body')?.scrollTop ?? 0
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
    if (r !== 'gone') {
      play(r === false ? 'no' : (typeof r === 'string' && r) || 'ui')
      paint()
    }
  }
  el.onchange = (ev) => {
    const b = ev.target.closest('select')
    if (b) on.pick?.(b), paint()
  }
  paint()
}
let lastTab = 'party'
export function menu(el, ctx) {
  const { save, names, faces } = ctx
  let tab = ctx.tab ?? lastTab
  if (tab === 'formations' && save.party.length < 2) tab = 'party'
  let who = save.party[0]
  let slot = null
  let note = ''
  const person = (id, extra = '') => `<button data-do="who" data-id="${id}" data-k="who-${id}" class="face ${id === who ? 'on' : ''}"><canvas data-who="${id}" width="16" height="16"></canvas><span>${names[id]}</span>${extra}</button>`
  const people = () => `<nav class="people">${save.party.map((id) => person(id, S.openVows(save, id) ? '<em>!</em>' : '')).join('')}</nav>`
  const pages = {
    party() {
      const p = S.fighter(save, who),
        xp = S.xpOf(save, who)
      return `${people()}<div class="split"><section>
        <h3>${names[who]} <small>Level ${p.level}</small></h3>
        <div class="stat"><b>HP</b>${bar(p.now / p.max, 'hp')}<span>${p.now}/${p.max}</span></div>
        <div class="stat"><b>XP</b>${bar(part(xp, p.level), 'xp')}<span>${p.level >= CAP ? 'Top' : total(p.level + 1) - xp + ' to go'}</span></div>
        <div class="stat"><b>Power</b>${bar(p.attack / 3)}<span>${Math.round(p.attack * 100)}</span></div>
        <div class="stat"><b>Speed</b>${bar(p.charge / 1.6)}<span>${Math.round(p.charge * 100)}</span></div>
        <div class="stat"><b>ATB</b><span class="pips">${'<u></u>'.repeat(p.slots)}</span><span>${p.slots} slots</span></div>
        <p class="jobs">${[p.home, p.second, p.third].map((r) => `${role(r)} ${Math.round((p.fit[r] ?? 0.75) * 100)}%`).join(' &nbsp; ')}</p>
        </section><section><h3>Vows</h3>${vowLevels
          .map((n, i) => {
            const can = p.level >= n
            return `<div class="vow ${can ? '' : 'shut'}"><small>Lv ${n}</small>${vows[who][i]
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
      const can = slot ? Object.keys(save.trunk).filter((k) => gear[k].slot === slot && S.canWear(who, k)) : []
      const diff = (k) => {
        const next = S.fighter(save, who, { ...worn, [slot]: k })
        const d = (name, a, b) => (a === b ? '' : `<em class="${b > a ? 'up' : 'down'}">${name} ${b > a ? '+' : ''}${b - a}</em>`)
        return d('HP', now.max, next.max) + d('Power', Math.round(now.attack * 100), Math.round(next.attack * 100)) + d('Speed', Math.round(now.charge * 100), Math.round(next.charge * 100))
      }
      return `${people()}<div class="split"><section><h3>${names[who]}</h3>${rows}
        <p class="fine">HP ${now.max} · Power ${Math.round(now.attack * 100)} · Speed ${Math.round(now.charge * 100)}</p></section>
        <section><h3>${slot ? 'In the pack' : 'Pick a slot'}</h3>${
          slot
            ? can.map((k) => `<button data-do="wear" data-item="${k}" data-k="wear-${k}" class="row"><b>${gear[k].name}${save.trunk[k] > 1 ? ' ×' + save.trunk[k] : ''}</b><span>${boon(gear[k])}</span>${diff(k)}</button>`).join('') +
              (worn[slot] && slot !== 'hand' ? '<button data-do="wear" data-k="off" class="row"><b>Take it off</b></button>' : '') +
              (!can.length ? '<p class="fine">Nothing else that fits here.</p>' : '')
            : ''
        }</section></div>`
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
      return `<p class="lead">Six plans, shifted between in a fight with 1 to 6. A star is a home role, the strongest. A minus was never learned, and is 25% weaker.</p>
        <div class="plan head" style="--n:${save.party.length}"><span></span>${save.party.map((id) => `<b>${names[id]}</b>`).join('')}</div>
        ${d
          .map(
            (f, i) => `<div class="plan" style="--n:${save.party.length}"><span><kbd>${i + 1}</kbd> ${f.name}</span>${f.roles
              .map((r, j) => {
                const p = S.fighter(save, save.party[j])
                return `<select data-row="${i}" data-col="${j}" data-k="f-${i}-${j}" aria-label="${f.name}, ${p.name}" style="color:${roles[r].color}">${Object.keys(roles).map((k) => `<option value="${k}" ${k === r ? 'selected' : ''}>${k}${k === p.home ? ' ★' : p.fit[k] ? '' : ' −'}</option>`).join('')}</select>`
              })
              .join('')}</div>`,
          )
          .join('')}
        <button data-do="defaults" data-k="defaults">Restore defaults</button>`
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
      <button data-do="options" data-k="options">Settings</button>
      <button data-do="restart" data-k="restart">Go back to the door<small>Puts every stone in this room back. Use it if you are stuck.</small></button>
      <button data-do="title" data-k="title">Save and quit to title</button></div>
      <p class="fine">The game saves by itself. You start again from the last door you came through.</p>`,
  }
  live(
    el,
    () => `<div class="panel wide"><header><nav class="tabs">${Object.entries(tabs)
      .filter(([k]) => k !== 'formations' || save.party.length > 1)
      .map(([k, v]) => `<button data-do="tab" data-tab="${k}" data-k="tab-${k}" aria-current="${tab === k}">${v}</button>`)
      .join('')}</nav><button data-do="close" data-close data-k="close" aria-label="Close">×</button></header><div class="body ${tab}">${pages[tab]()}${note ? `<p class="note">${note}</p>` : ''}</div></div>`,
    {
      tab: (b) => {
        tab = lastTab = b.dataset.tab
        slot = null
        note = ''
      },
      who: (b) => {
        who = b.dataset.id
        slot = null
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
      carry: (b) => {
        save.embers[b.dataset.ember] = b.dataset.id
        ctx.changed()
        return 'ember'
      },
      pick: (b) => {
        const d = S.deckOf(save)
        d[b.dataset.row].roles[b.dataset.col] = b.value
        S.keepDeck(save, d)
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
