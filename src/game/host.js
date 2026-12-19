import { EVT } from './events.js'
import { dealRound } from './rules.js'
import { MIN_PLAYERS, REVEAL_SECONDS } from '../config.js'
import { addAcceptance, pruneAcceptance, everyoneAccepted } from './acceptance.js'

export function createHost({ getState, setState, broadcast }) {
  function setPhase(phase, extra = {}) {
    setState({ phase, ...extra })
    broadcast({ type: EVT.PHASE, phase, ...extra })
  }

  function publishAccepted(accepted) {
    setState({ accepted })
    broadcast({ type: EVT.RULES_UPDATE, accepted })
  }

    function startRound() {
    const s = getState()
    const roundNumber = (s.roundNumber || 0) + 1
    const deal = dealRound({
      players: s.players,
      usedMoles: s.usedMoles || [],
      usedWords: s.usedWords || [],
      round: roundNumber,
    })

    // Host-only bookkeeping, never broadcast
    setState({
      usedMoles: [...(s.usedMoles || []), deal.moleId],
      usedWords: [...(s.usedWords || []), deal.word],
    })

    // Everyone gets the reveal phase and the round data
 // Everyone gets the round data first, then the phase change
    broadcast({ type: EVT.ROUND, round: deal, roundNumber })
    setPhase('reveal', { round: deal, roundNumber })

      setTimeout(() => {
        if (getState().phase === 'reveal') setPhase('clue1')
      }, REVEAL_SECONDS * 1000)
  }

  function checkAllAccepted() {
    const s = getState()
    if (s.phase === 'rules' && everyoneAccepted(s.players, s.accepted)) startRound()
  }

  function startRules() {
    if (getState().players.length < MIN_PLAYERS) return
    setPhase('rules', { accepted: [] })
  }

  function accept(id) {
    const s = getState()
    if (s.phase !== 'rules') return
    publishAccepted(addAcceptance(s.accepted, id, s.players))
    checkAllAccepted()
  }

  function onPlayersChanged() {
    const s = getState()
    if (s.phase !== 'rules') return
    publishAccepted(pruneAcceptance(s.accepted, s.players))
    checkAllAccepted()
  }

  function handle(msg, fromId) {
    if (msg.type === EVT.ACCEPT) accept(fromId)
  }

  return { startRules, startRound, accept, onPlayersChanged, handle }
}