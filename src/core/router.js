import { render } from '../ui/dom.js'
import * as home from '../ui/screens/home.js'
import * as connecting from '../ui/screens/connecting.js'
import * as lobby from '../ui/screens/lobby.js'
import * as rules from '../ui/screens/rules.js'
import * as playing from '../ui/screens/playing.js'
import * as reveal from '../ui/screens/reveal.js'
import { scoreBadgeView } from '../ui/components/scoreBadge.js'

// clue1 uses the playing screen until the real clue screen exists
const screens = { home, connecting, lobby, rules, playing, reveal, clue1: playing }

// Phases that show the Mole/Crew score badge in the top-right corner
const BADGE_PHASES = ['playing', 'reveal', 'clue1']

export function mountRouter({ getState, subscribe, actions }) {
  const show = (state) => {
    if (state.phase === 'reveal' && !state.round) return
    const screen = screens[state.phase]
    if (!screen) return
    const badge = BADGE_PHASES.includes(state.phase) ? scoreBadgeView(state) : ''
    render(badge + screen.view(state))
    screen.bind?.(actions, state)
  }
  subscribe(show)
  show(getState())
}