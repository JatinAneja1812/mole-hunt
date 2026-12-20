import { $, esc } from '../dom.js'
import { GUESS_SECONDS } from '../../config.js'
import { topBar, bindPeek } from '../common/parts.js'
import { timing } from '../common/timing.js'

export const view = (s) => {
  const isMole = s.round.moleId === s.selfId
  const mole = s.players.find((p) => p.id === s.round.moleId)?.name ?? '?'
  const timer = `<div class="turn-timer"><span style="${timing(s, GUESS_SECONDS).vars}"></span></div>`

  const body = isMole
    ? `<p class="g-title">🕳️ You were caught!</p>
       <p class="g-sub">Guess the secret word to steal a point.<br>Category: <b>${esc(s.round.category)}</b></p>
       ${timer}
       <form id="guess-form" class="clue-form">
         <input id="guess-input" maxlength="40" autocomplete="off" autocapitalize="none"
                autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="The secret word is…" />
         <button class="send-btn" type="submit">Lock in guess</button>
       </form>
       <p id="guess-err" class="clue-err"></p>`
    : `<p class="g-title">🕵️ ${esc(mole)} was caught!</p>
       <p class="g-sub">They're trying to guess the secret word…</p>
       ${timer}
       <p class="g-wait">Fingers crossed 🤞</p>`

  return `
    <section class="scr guess">
      <div class="g-top">${topBar(s, 'Last chance')}</div>
      <div class="g-card">${body}</div>
    </section>`
}

export function bind(actions, s) {
  bindPeek()
  const form = $('guess-form')
  if (!form) return
  const input = $('guess-input')
  input.focus()
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const word = input.value.trim()
    if (!word) return ($('guess-err').textContent = 'Type your guess')
    actions.sendGuess(word)
    form.querySelector('button').disabled = true
    input.disabled = true
  })
}