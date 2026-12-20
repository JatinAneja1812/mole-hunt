import { $, esc } from '../dom.js'
import { DISCUSS_SECONDS } from '../../config.js'
import { topBar, bindPeek } from '../common/parts.js'

const TOTAL = DISCUSS_SECONDS * 1000
let clock = { round: -1, start: 0 }
let tick = null

export const view = (s) => {
  if (clock.round !== s.roundNumber) clock = { round: s.roundNumber, start: Date.now() }
  const elapsed = Math.min(Date.now() - clock.start, TOTAL)
  const left = Math.max(0, Math.ceil((TOTAL - elapsed) / 1000))
  const style = `--t:${DISCUSS_SECONDS}s;--d:-${elapsed}ms`

  const ready = s.ready || []
  const me = ready.includes(s.selfId)
  const btn = me
    ? `<button class="ready-btn waiting" disabled>⏳ Waiting for others · ${ready.length}/${s.players.length}</button>`
    : `<button id="ready-btn" class="ready-btn">✅ Ready to vote${ready.length ? ` · ${ready.length}/${s.players.length}` : ''}</button>`

  const players = s.turnOrder.map((id) => s.players.find((p) => p.id === id)).filter(Boolean)
  const word = (id, lap) => {
    const c = s.clues.find((x) => x.id === id && x.lap === lap)
    return c ? esc(c.word) : ''
  }
  const board = players.map((p, i) => `
    <li class="mini ${p.id === s.selfId ? 'me' : ''}">
      <span class="mini-name"><i>${i + 1}</i>${esc(p.name)}</span>
      <span class="mini-w ${word(p.id, 1) === '—' ? 'skip' : ''}">${word(p.id, 1)}</span>
      <span class="mini-w ${word(p.id, 2) === '—' ? 'skip' : ''}">${word(p.id, 2)}</span>
    </li>`).join('')

  return `
    <section class="talk" style="${style}">
      ${topBar(s, 'Discussion')}
      <div class="talk-mid">
        <div class="ring-timer">
          <svg viewBox="0 0 200 200">
            <circle class="ring-bg" cx="100" cy="100" r="90" />
            <circle class="ring-fg" cx="100" cy="100" r="90" />
          </svg>
          <span id="talk-num" class="ring-num">${left}</span>
        </div>
        <p class="talk-msg">🗣️ Discuss who the <b>Mole</b> is. Be ready to vote!</p>
        <div class="board">
          <div class="board-head"><span>Player</span><span>Lap 1</span><span>Lap 2</span></div>
          <ul class="board-list">${board}</ul>
        </div>
      </div>
      <footer class="talk-foot">${btn}</footer>
    </section>`
}

export function bind(actions) {
  bindPeek()
  clearInterval(tick)
  const num = $('talk-num')
  tick = setInterval(() => {
    const el = $('talk-num')
    if (!el) return clearInterval(tick)
    el.textContent = Math.max(0, Math.ceil((TOTAL - (Date.now() - clock.start)) / 1000))
  }, 250)

  const btn = $('ready-btn')
  if (btn) btn.addEventListener('click', () => {
    btn.disabled = true
    actions.sendReady()
  })
}