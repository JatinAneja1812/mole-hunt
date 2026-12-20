import { $, esc } from '../dom.js'
import { CLUE_SECONDS } from '../../config.js'
import { sameWord, isRepeat } from '../../game/rules.js'
import { timing } from '../common/timing.js'

const hue = (i) => (i * 62 + 255) % 360

const slot = (s, id, lap) => {
  const c = s.clues.find((x) => x.id === id && x.lap === lap)
  const waiting = !c && s.lap === lap && s.turnOrder[s.turnIndex] === id
  const cls = c ? (c.word === '—' ? 'slot skipped' : 'slot filled') : waiting ? 'slot waiting' : 'slot'
  const text = c ? esc(c.word) : waiting ? '…' : ''
  return `<span class="${cls}"><small>Lap ${lap}</small><b>${text}</b></span>`
}

export const row = (p, i, s) => {
  const now = s.turnOrder[s.turnIndex] === p.id
  const bars = now ? '<span class="bars"><i></i><i></i><i></i><i></i></span>' : ''
  return `
    <li class="row ${now ? 'now' : ''} ${p.id === s.selfId ? 'me' : ''}">
      <span class="avatar" style="--h:${hue(i)}">${esc((p.name || '?').trim().charAt(0).toUpperCase())}<sup>${i + 1}</sup></span>
      <span class="row-name">${esc(p.name)}${p.id === s.selfId ? ' <em>you</em>' : ''}${bars}</span>
      ${slot(s, p.id, 1)}
      ${slot(s, p.id, 2)}
    </li>`
}

export const view = (s) => {
  const r = s.round
  const isMole = r.moleId === s.selfId
  const players = s.turnOrder.map((id) => s.players.find((p) => p.id === id)).filter(Boolean)
  const currentId = s.turnOrder[s.turnIndex]
  const current = players.find((p) => p.id === currentId)
  const mine = currentId === s.selfId
  const timer = `<div class="turn-timer"><span style="${timing(s, CLUE_SECONDS).vars}"></span></div>`

  const dock = mine
    ? `<p class="dock-title">🎤 Your turn — say it out loud, then type it</p>
       ${timer}
       <form id="clue-form" class="clue-form">
         <input id="clue-input" maxlength="20" autocomplete="off" autocapitalize="none"
                autocorrect="off" spellcheck="false" enterkeyhint="send" placeholder="Type one word" />
         <button class="send-btn" type="submit">Send &amp; pass</button>
       </form>
       <p id="clue-err" class="clue-err"></p>`
    : `<p class="dock-title">🎤 ${esc(current?.name || '...')} is giving a clue…</p>
       ${timer}
       <p class="dock-sub">Listen carefully</p>`

  return `
    <section class="clue">
      <header class="clue-top">
        <div class="peek-wrap">
          <button id="peek" class="peek" type="button" aria-label="Hold to see your secret">👀</button>
          <div class="peek-card">${isMole
            ? `🕳️ You're the <b>Mole</b>`
            : `Secret word<b>${esc(r.word)}</b>`}</div>
        </div>
        <div class="lap-box">
          <b>Lap ${s.lap} of 2</b>
          <span class="dots"><i class="on"></i><i class="${s.lap >= 2 ? 'on' : ''}"></i></span>
        </div>
        <span></span>
      </header>

      <div class="cat-line"><span class="cat-pill">${esc(r.category)}</span></div>

      <ul class="rows">${players.map((p, i) => row(p, i, s)).join('')}</ul>

      <footer class="dock">${dock}</footer>
    </section>`
}

export function bind(actions, s) {
  const chip = $('peek')
  const open = () => chip.parentElement.classList.add('open')
  const close = () => chip.parentElement.classList.remove('open')
  chip.addEventListener('pointerdown', open)
  ;['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => chip.addEventListener(e, close))
  chip.addEventListener('contextmenu', (e) => e.preventDefault())

  const form = $('clue-form')
  if (!form) return
  const input = $('clue-input')
  input.focus()

  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const word = input.value.trim()
    const err = $('clue-err')
    const isMole = s.round.moleId === s.selfId

    if (!word) return (err.textContent = 'Type one word')
    if (/\s/.test(word)) return (err.textContent = 'One word only')
    if (!isMole && sameWord(word, s.round.word))
      return (err.textContent = "That's the secret word!")
    if (isRepeat(word, s.clues))
      return (err.textContent = 'Already used - try another word')

    actions.sendClue(word)
    form.querySelector('button').disabled = true
  })
}