import { $, esc } from '../dom.js'

export const topBar = (s, title, sub = '') => {
  const isMole = s.round.moleId === s.selfId
  return `
    <header class="clue-top">
      <div class="peek-wrap">
        <button id="peek" class="peek" type="button" aria-label="Hold to see your secret">👀</button>
        <div class="peek-card">${isMole
          ? `🕳️ You're the <b>Mole</b>`
          : `Secret word<b>${esc(s.round.word)}</b>`}</div>
      </div>
      <div class="lap-box"><b>${title}</b>${sub}</div>
      <span></span>
    </header>
    <div class="cat-line"><span class="cat-pill">${esc(s.round.category)}</span></div>`
}

export function bindPeek() {
  const chip = $('peek')
  if (!chip) return
  const open = () => chip.parentElement.classList.add('open')
  const close = () => chip.parentElement.classList.remove('open')
  chip.addEventListener('pointerdown', open)
  ;['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => chip.addEventListener(e, close))
  chip.addEventListener('contextmenu', (e) => e.preventDefault())
}