import { esc } from '../dom.js'
import { TOTAL_ROUNDS } from '../../config.js'

const hue = (i) => (i * 62 + 255) % 360

export const view = (s) => {
  const r = s.result
  if (!r) return ''
  const idx = (id) => s.players.findIndex((p) => p.id === id)
  const mp = s.players.find((p) => p.id === r.moleId)
  const mole = mp?.name ?? '?'
  const guess = r.guess ? `“${esc(r.guess)}”` : 'nothing'

  const outcome = !r.caught
    ? { cls: 'good-mole', icon: '🕳️', head: 'The Mole got away!', text: `Nobody found <b>${esc(mole)}</b>`, pts: 'Mole +2' }
    : r.guessOk
      ? { cls: 'good-mole', icon: '🎯', head: 'Caught, but clever!', text: `<b>${esc(mole)}</b> guessed ${guess} and was right`, pts: 'Mole +1' }
      : { cls: 'good-crew', icon: '🔍', head: 'The Crew wins!', text: `<b>${esc(mole)}</b> guessed ${guess} and missed`, pts: 'Every Crew +1' }

  const dots = Array.from({ length: TOTAL_ROUNDS }, (_, i) =>
    `<i class="${i < s.roundNumber ? 'on' : ''}"></i>`).join('')

  const ranked = [...s.players].sort((a, b) => {
    const A = s.scores[a.id] || {}, B = s.scores[b.id] || {}
    return (B.mole || 0) + (B.crew || 0) - ((A.mole || 0) + (A.crew || 0))
  })

  const rows = ranked.map((p, rank) => {
    const gain = r.gain[p.id] || { mole: 0, crew: 0 }
    const sc = s.scores[p.id] || {}
    const isM = p.id === r.moleId
    const chips =
      (gain.mole ? `<em class="chip mole">+${gain.mole}</em>` : '') +
      (gain.crew ? `<em class="chip crew">+${gain.crew}</em>` : '') ||
      `<em class="chip none">0</em>`
    return `
      <li class="sm-row ${p.id === s.selfId ? 'me' : ''}" style="--i:${rank}">
        <span class="sm-rank">${rank + 1}</span>
        <span class="avatar" style="--h:${hue(idx(p.id))}">${esc((p.name || '?').trim().charAt(0).toUpperCase())}</span>
        <span class="sm-name">${esc(p.name)}${isM ? '<small>🕳️ Mole</small>' : ''}</span>
        <span class="sm-gain">${chips}</span>
        <b class="sm-num">${sc.mole || 0}</b>
        <b class="sm-num">${sc.crew || 0}</b>
      </li>`
  }).join('')

  const acc = s.accepted || []
  const me = acc.includes(s.selfId)
  const last = s.roundNumber >= TOTAL_ROUNDS
  const label = last ? 'See final results' : `Ready for round ${s.roundNumber + 1}`
  const btn = me
    ? `<button class="ready-btn waiting" disabled>⏳ Waiting for others · ${acc.length}/${s.players.length}</button>`
    : `<button id="next-btn" class="ready-btn">${label} · ${acc.length}/${s.players.length}</button>`

  return `
    <section class="scr summary">
      <div class="sm-body">
        <header class="sm-head">
          <span class="sm-kicker">Round ${s.roundNumber} of ${TOTAL_ROUNDS}</span>
          <span class="sm-dots">${dots}</span>
        </header>

        <div class="sm-word">
          <small>The secret word was</small>
          <b>${esc(r.word)}</b>
        </div>

        <div class="sm-outcome ${outcome.cls}">
          <span class="sm-icon">${outcome.icon}</span>
          <div class="sm-otext">
            <strong>${outcome.head}</strong>
            <span>${outcome.text}</span>
          </div>
          <span class="sm-pts">${outcome.pts}</span>
        </div>

        <div class="sm-board">
          <div class="sm-bhead">
            <span></span><span></span><span>Player</span><span>Round</span><span>Mole</span><span>Crew</span>
          </div>
          <ul class="sm-list">${rows}</ul>
        </div>
      </div>

      <footer class="sm-foot">${btn}</footer>
    </section>`
}

export function bind(actions) {
  const b = document.getElementById('next-btn')
  if (b) b.addEventListener('click', () => {
    b.disabled = true
    actions.acceptRules()
  })
}