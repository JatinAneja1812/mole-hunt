import { esc } from '../dom.js'
import { once, win as winSound, lose as loseSound } from '../common/sound.js'

const outcome = (s) => {
  const isMole = s.round.moleId === s.selfId
  if (isMole) {
    const win = !s.caught
    return {
      win,
      title: win ? 'You fooled everyone!' : 'You got caught!',
      sub: win ? 'Nobody found you' : 'Now guess the secret word…',
    }
  }
  const win = s.votes?.[s.selfId] === s.round.moleId
  return {
    win,
    title: win ? 'You found the Mole!' : 'You failed…',
    sub: win ? 'Great detective work' : 'You picked the wrong player',
  }
}

export const view = (s) => {
  const o = outcome(s)
  const mole = s.players.find((p) => p.id === s.round.moleId)?.name ?? '?'
  return `
    <section class="scr verdict ${o.win ? 'win' : 'lose'}">
      <div class="v-icon">${o.win ? '✅' : '❌'}</div>
      <h1>${o.title}</h1>
      <p class="v-sub">${o.sub}</p>
      <div class="v-mole"><small>The Mole was</small><b>${esc(mole)}</b></div>
    </section>`
}

export function bind(actions, s) {
  once(`verdict-${s.roundNumber}`, () => (outcome(s).win ? winSound() : loseSound()))
}