import { esc } from '../dom.js'
import { DRUMROLL_SECONDS, VOTE_STEP_MS } from '../../config.js'
import { once, drumroll, tick } from '../common/sound.js'

export const view = (s) => {
  const name = (id) => s.players.find((p) => p.id === id)?.name ?? '?'
  const lines = s.turnOrder.map((id, i) => {
    const t = s.votes?.[id]
    return `
      <li style="--i:${i}">
        <b class="vl-from">${esc(name(id))}</b>
        <span class="vl-arrow">➜</span>
        <b class="vl-to ${t ? '' : 'none'}">${t ? esc(name(t)) : 'no vote'}</b>
      </li>`
  }).join('')

  return `
    <section class="scr drum" style="--step:${VOTE_STEP_MS}ms">
      <div class="drum-icon">🥁</div>
      <h1 class="drum-title">Drum roll…</h1>
      <p class="drum-sub">Who did everyone vote for?</p>
      <ul class="vote-lines">${lines}</ul>
    </section>`
}

export function bind(actions, s) {
  once(`drum-${s.roundNumber}`, () => {
    drumroll(DRUMROLL_SECONDS + (s.turnOrder.length * VOTE_STEP_MS) / 1000)
    s.turnOrder.forEach((_, i) => setTimeout(() => tick(i), 900 + i * VOTE_STEP_MS))
  })
}