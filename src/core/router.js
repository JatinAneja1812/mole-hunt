import { render } from '../ui/dom.js'
import * as home from '../ui/screens/home.js'
import * as connecting from '../ui/screens/connecting.js'
import * as lobby from '../ui/screens/lobby.js'
import * as rules from '../ui/screens/rules.js'
import * as playing from '../ui/screens/playing.js'
import * as reveal from '../ui/screens/reveal.js'
import * as clue from '../ui/screens/clue.js'
import * as discuss from '../ui/screens/discuss.js'
import * as vote from '../ui/screens/vote.js'
import { scoreBadgeView } from '../ui/components/scoreBadge.js'

const screens = { home, connecting, lobby, rules, playing, reveal, clue1: clue, clue2: clue, discuss, vote }

// Phases that show the Mole/Crew score badge in the top-right corner
const BADGE_PHASES = ['playing', 'reveal', 'clue1', 'clue2', 'discuss', 'vote']

export function mountRouter({ getState, subscribe, actions }) {
  const show = (state) => {
    if (['reveal', 'clue1', 'clue2', 'discuss', 'vote'].includes(state.phase) && !state.round) return
    const screen = screens[state.phase]
    if (!screen) return
    const badge = BADGE_PHASES.includes(state.phase) ? scoreBadgeView(state) : ''
    render(badge + screen.view(state))
    screen.bind?.(actions, state)
  }
  subscribe(show)
  show(getState())
}