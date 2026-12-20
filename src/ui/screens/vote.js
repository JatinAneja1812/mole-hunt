import { $, esc } from '../dom.js'
import { VOTE_SECONDS } from '../../config.js'
import { topBar, bindPeek } from '../common/parts.js'
import { timing } from '../common/timing.js'

let picked = { round: 0, id: null }
const hue = (i) => (i * 62 + 255) % 360

const card = (p, i, s, locked) => {
  const words = s.clues.filter((c) => c.id === p.id).map((c) => esc(c.word)).join(' · ')
  const on = picked.round === s.roundNumber && picked.id === p.id
  return `
    <li>
      <button class="vote-card ${on ? 'picked' : ''}" data-id="${esc(p.id)}" ${locked ? 'disabled' : ''}>
        <span class="avatar" style="--h:${hue(i)}">${esc((p.name || '?').trim().charAt(0).toUpperCase())}</span>
        <span class="vote-info"><b>${esc(p.name)}</b><small>${words || '—'}</small></span>
        <span class="vote-check">${on ? '✓' : ''}</span>
      </button>
    </li>`
}

export const view = (s) => {
  const locked = (s.voted || []).includes(s.selfId)
  const others = s.turnOrder
    .map((id, i) => ({ p: s.players.find((x) => x.id === id), i }))
    .filter((x) => x.p && x.p.id !== s.selfId)
  const status = locked
    ? `✅ Vote locked · ${(s.voted || []).length}/${s.players.length} voted`
    : 'Tap the player you think is the Mole'

  return `
    <section class="clue">
      ${topBar(s, 'Vote', '<span class="dots"><i class="on"></i><i class="on"></i></span>')}
      <ul class="rows vote-list">${others.map((x) => card(x.p, x.i, s, locked)).join('')}</ul>
      <footer class="dock">
        <p class="dock-title">🕵️ Who is the Mole?</p>
        <div class="turn-timer"><span style="${timing(s, VOTE_SECONDS).vars}"></span></div>
        <p class="vote-status ${locked ? 'locked' : ''}">${status}</p>
      </footer>
    </section>`
}

export function bind(actions, s) {
  bindPeek()
  if ((s.voted || []).includes(s.selfId)) return
  document.querySelectorAll('.vote-card').forEach((btn) =>
    btn.addEventListener('click', () => {
      picked = { round: s.roundNumber, id: btn.dataset.id }
      actions.sendVote(btn.dataset.id)
    })
  )
}