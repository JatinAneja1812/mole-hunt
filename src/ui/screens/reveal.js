import { esc } from '../dom.js'
import { REVEAL_SECONDS, TOTAL_ROUNDS } from '../../config.js'
import { timing } from '../common/timing.js'

const BUBBLES = [
  { x: 8, s: 38, d: 0, t: 9 },
  { x: 22, s: 16, d: 2.5, t: 7 },
  { x: 36, s: 54, d: 1, t: 11 },
  { x: 50, s: 22, d: 4, t: 8 },
  { x: 63, s: 44, d: 0.5, t: 10 },
  { x: 76, s: 14, d: 3, t: 7.5 },
  { x: 88, s: 32, d: 1.8, t: 9.5 },
]

const floaters = () =>
  BUBBLES.map(
    (b) => `<span class="bubble" style="left:${b.x}%;width:${b.s}px;height:${b.s}px;animation-duration:${b.t}s;animation-delay:${b.d}s"></span>`,
  ).join('')

export const view = (s) => {
  const r = s.round
  const isMole = r.moleId === s.selfId
  const tm = timing(s, REVEAL_SECONDS)

  const front = isMole
    ? `<p class="r-eyebrow">Round ${r.round} of ${TOTAL_ROUNDS}</p>
       <div class="r-emoji">🕵️</div>
       <h1 class="r-role">YOU ARE THE MOLE</h1>
       <p class="r-label">Category</p>
       <h2 class="r-category">${esc(r.category)}</h2>
       <p class="r-hint">You don't know the word. Blend in!</p>`
    : `<p class="r-eyebrow">Round ${r.round} of ${TOTAL_ROUNDS}</p>
       <div class="r-emoji">🔍</div>
       <h1 class="r-role">YOU ARE CREW</h1>
       <p class="r-label">Category</p>
       <h2 class="r-category">${esc(r.category)}</h2>
       <p class="r-label">Secret word</p>
       <h2 class="r-word">${esc(r.word)}</h2>`

  return `
    <section class="reveal ${isMole ? 'is-mole' : 'is-crew'}" style="--reveal-s:${REVEAL_SECONDS}s">
      <div class="r-floaters">${floaters()}</div>
      <div class="flip">
        <div class="flip-inner">
          <div class="face back"><span>?</span><small>Don't let anyone see</small></div>
          <div class="face front">${front}</div>
        </div>
      </div>
      <div class="reveal-timer"><span style="animation-duration:${REVEAL_SECONDS}s;animation-delay:-${tm.elapsed}ms"></span></div>
    </section>`
}