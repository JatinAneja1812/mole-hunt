import { EVT } from './events.js'
import { dealRound, sameWord, isRepeat } from './rules.js'
import { MIN_PLAYERS, REVEAL_SECONDS, CLUE_SECONDS, DISCUSS_SECONDS, VOTE_SECONDS } from '../config.js'
import { addAcceptance, pruneAcceptance, everyoneAccepted } from './acceptance.js'

export function createHost({ getState, setState, broadcast }) {
  let turnTimer = null
  let phaseTimer = null
  let votes = {}

  function setPhase(phase, extra = {}) {
    setState({ phase, ...extra })
    broadcast({ type: EVT.PHASE, phase, ...extra })
  }

  function publish(patch) {
    setState(patch)
    broadcast({ type: EVT.TURN, ...patch })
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

    setState({
      usedMoles: [...(s.usedMoles || []), deal.moleId],
      usedWords: [...(s.usedWords || []), deal.word],
    })

    broadcast({ type: EVT.ROUND, round: deal, roundNumber })
    setPhase('reveal', { round: deal, roundNumber })

    setTimeout(() => {
      if (getState().phase === 'reveal') startClueLap(1, [])
    }, REVEAL_SECONDS * 1000)
  }

  // ---- clue laps: seat order = join order ----
  function startClueLap(lap, clues) {
    const s = getState()
    setPhase('clue' + lap, {
      lap,
      turnOrder: s.players.map((p) => p.id),
      turnIndex: 0,
      clues,
    })
    armTurn()
  }

  function armTurn() {
    clearTimeout(turnTimer)
    const { turnOrder, turnIndex } = getState()
    const id = turnOrder[turnIndex]
    turnTimer = setTimeout(() => submitClue(id, ''), CLUE_SECONDS * 1000 + 1500)
  }

  function submitClue(id, raw) {
    const s = getState()
    if (!s.phase.startsWith('clue')) return
    if (s.turnOrder[s.turnIndex] !== id) return

    let word = String(raw || '').trim().split(/\s+/)[0].slice(0, 20)
    if (!word) word = '—'
    if (word !== '—') {
      const isSecret = id !== s.round.moleId && sameWord(word, s.round.word)
      if (isSecret || isRepeat(word, s.clues)) word = '—'
    }

    clearTimeout(turnTimer)
    const clues = [...s.clues, { id, lap: s.lap, word }]
    const next = s.turnIndex + 1

    if (next < s.turnOrder.length) {
      publish({ clues, turnIndex: next })
      armTurn()
    } else if (s.lap === 1) {
      startClueLap(2, clues)
    } else {
      startDiscuss(clues)
    }
  }

    // ---- discussion + vote ----
  function startDiscuss(clues) {
    setPhase('discuss', { clues, turnIndex: -1, ready: [] })
    clearTimeout(phaseTimer)
    phaseTimer = setTimeout(startVote, DISCUSS_SECONDS * 1000 + 500)
  }

  function submitReady(id) {
    const s = getState()
    if (s.phase !== 'discuss') return
    if (!s.players.some((p) => p.id === id)) return
    if (s.ready.includes(id)) return
    const ready = [...s.ready, id]
    publish({ ready })
    if (s.players.every((p) => ready.includes(p.id))) startVote()
  }

  function startVote() {
    if (getState().phase !== 'discuss') return
    votes = {}
    setPhase('vote', { voted: [], votes: {}, tally: {} })
    clearTimeout(phaseTimer)
    phaseTimer = setTimeout(endVote, VOTE_SECONDS * 1000 + 1500)
  }

  function submitVote(id, target) {
    const s = getState()
    if (s.phase !== 'vote' || votes[id]) return
    const ids = s.players.map((p) => p.id)
    if (!ids.includes(id) || !ids.includes(target) || target === id) return
    votes[id] = target
    publish({ voted: Object.keys(votes) })
    if (Object.keys(votes).length >= ids.length) endVote()
  }

  function endVote() {
    if (getState().phase !== 'vote') return
    clearTimeout(phaseTimer)
    const tally = {}
    Object.values(votes).forEach((t) => (tally[t] = (tally[t] || 0) + 1))
    setPhase('drumroll', { votes: { ...votes }, tally })
  }

  // ---- rules ----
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
    if (msg.type === EVT.CLUE) submitClue(fromId, msg.word)
    if (msg.type === EVT.READY) submitReady(fromId)
    if (msg.type === EVT.VOTE) submitVote(fromId, msg.target)
  }

  return { startRules, startRound, accept, submitClue, submitReady, submitVote, onPlayersChanged, handle }
}