import { EVT } from './events.js'
import { dealRound, sameWord, isRepeat } from './rules.js'
import {
  MIN_PLAYERS, REVEAL_SECONDS, CLUE_SECONDS, DISCUSS_SECONDS, VOTE_SECONDS,
  DRUMROLL_SECONDS, VOTE_STEP_MS, VERDICT_SECONDS, GUESS_SECONDS, TOTAL_ROUNDS,
} from '../config.js'
import { addAcceptance, pruneAcceptance, everyoneAccepted } from './acceptance.js'

export function createHost({ getState, setState, broadcast }) {
  let turnTimer = null
  let phaseTimer = null
  let votes = {}

  function setPhase(phase, extra = {}, secs = 0) {
    const t = secs ? { phaseEndsAt: Date.now() + secs * 1000 } : {}
    setState({ phase, ...extra, ...t })
    broadcast({ type: EVT.PHASE, phase, ...extra, ...(secs ? { endsIn: secs * 1000 } : {}) })
  }

  function publish(patch, secs = 0) {
    const t = secs ? { phaseEndsAt: Date.now() + secs * 1000 } : {}
    setState({ ...patch, ...t })
    broadcast({ type: EVT.TURN, ...patch, ...(secs ? { endsIn: secs * 1000 } : {}) })
  }

  function publishAccepted(accepted) {
    setState({ accepted })
    broadcast({ type: EVT.RULES_UPDATE, accepted })
  }

  // ---- round start ----
  function startRound() {
    const s = getState()
    const roundNumber = (s.roundNumber || 0) + 1
    const deal = dealRound({
      players: s.players,
      usedMoles: s.usedMoles || [],
      usedWords: s.usedWords || [],
      round: roundNumber,
    })
    votes = {}

    setState({
      usedMoles: [...(s.usedMoles || []), deal.moleId],
      usedWords: [...(s.usedWords || []), deal.word],
    })

    broadcast({ type: EVT.ROUND, round: deal, roundNumber })
    setPhase('reveal', {
      round: deal, roundNumber, clues: [], voted: [], ready: [],
      votes: {}, tally: {}, caught: false, result: null, accepted: [],
    }, REVEAL_SECONDS)

    setTimeout(() => {
      if (getState().phase === 'reveal') startClueLap(1, [])
    }, REVEAL_SECONDS * 1000 + 400)
  }

  // ---- clue laps ----
  function startClueLap(lap, clues) {
    const s = getState()
    setPhase('clue' + lap, {
      lap,
      turnOrder: s.players.map((p) => p.id),
      turnIndex: 0,
      clues,
    }, CLUE_SECONDS)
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
      publish({ clues, turnIndex: next }, CLUE_SECONDS)
      armTurn()
    } else if (s.lap === 1) {
      startClueLap(2, clues)
    } else {
      startDiscuss(clues)
    }
  }

  // ---- discussion + vote ----
  function startDiscuss(clues) {
    setPhase('discuss', { clues, turnIndex: -1, ready: [] }, DISCUSS_SECONDS)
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
    setPhase('vote', { voted: [], votes: {}, tally: {} }, VOTE_SECONDS)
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
    const s = getState()
    if (s.phase !== 'vote') return
    clearTimeout(phaseTimer)
    const moleId = s.round.moleId
    const tally = {}
    Object.values(votes).forEach((t) => (tally[t] = (tally[t] || 0) + 1))
    const caught = Object.entries(votes).some(([v, t]) => t === moleId && v !== moleId)

    setPhase('drumroll', { votes: { ...votes }, tally, caught })
    const wait = DRUMROLL_SECONDS * 1000 + s.players.length * VOTE_STEP_MS + 1200
    phaseTimer = setTimeout(startVerdict, wait)
  }

  // ---- verdict, Mole guess, scoring ----
  function startVerdict() {
    if (getState().phase !== 'drumroll') return
    setPhase('verdict')
    clearTimeout(phaseTimer)
    phaseTimer = setTimeout(() => {
      if (getState().phase !== 'verdict') return
      getState().caught ? startGuess() : finishRound(null)
    }, VERDICT_SECONDS * 1000)
  }

  function startGuess() {
    setPhase('guess', {}, GUESS_SECONDS)
    clearTimeout(phaseTimer)
    phaseTimer = setTimeout(
      () => submitGuess(getState().round.moleId, ''),
      GUESS_SECONDS * 1000 + 1500
    )
  }

  function submitGuess(id, raw) {
    const s = getState()
    if (s.phase !== 'guess' || id !== s.round.moleId) return
    clearTimeout(phaseTimer)
    const guess = String(raw || '').trim().slice(0, 40)
    finishRound({ guess, ok: !!guess && sameWord(guess, s.round.word) })
  }

    function closeRoom() {
    clearTimeout(turnTimer)
    clearTimeout(phaseTimer)
    broadcast({ type: EVT.CLOSED })
  }

  function finishRound(g) {
    const s = getState()
    const { moleId, word } = s.round
    const caught = s.caught

    const gain = {}
    s.players.forEach((p) => (gain[p.id] = { mole: 0, crew: 0 }))
    const crewIds = s.players.filter((p) => p.id !== moleId).map((p) => p.id)

    Object.entries(votes).forEach(([v, t]) => {
      if (t === moleId && v !== moleId && gain[v]) gain[v].crew += 1
    })
    if (!caught) gain[moleId].mole += 2
    else if (g?.ok) gain[moleId].mole += 1
    else crewIds.forEach((id) => (gain[id].crew += 1))

    const scores = { ...s.scores }
    s.players.forEach((p) => {
      const a = { mole: 0, crew: 0, crewRounds: 0, correct: 0, against: 0, ...scores[p.id] }
      a.mole += gain[p.id].mole
      a.crew += gain[p.id].crew
      if (p.id === moleId) a.against += s.tally[p.id] || 0
      else {
        a.crewRounds += 1
        if (votes[p.id] === moleId) a.correct += 1
      }
      scores[p.id] = a
    })

    const result = {
      word, moleId, caught,
      guess: g ? g.guess : null,
      guessOk: g ? g.ok : null,
      gain,
    }
    setPhase('summary', { scores, result, accepted: [] })
  }

  // ---- rules / next-round acceptance ----
  const ACCEPT_PHASES = ['rules', 'summary']

  function checkAllAccepted() {
    const s = getState()
    if (!ACCEPT_PHASES.includes(s.phase)) return
    if (!everyoneAccepted(s.players, s.accepted)) return
    if (s.phase === 'rules') return startRound()
    if (s.roundNumber >= TOTAL_ROUNDS) return setPhase('final')
    startRound()
  }

  function startRules() {
    if (getState().players.length < MIN_PLAYERS) return
    setPhase('rules', { accepted: [] })
  }

  function accept(id) {
    const s = getState()
    if (!ACCEPT_PHASES.includes(s.phase)) return
    publishAccepted(addAcceptance(s.accepted, id, s.players))
    checkAllAccepted()
  }

  function onPlayersChanged() {
    const s = getState()
    if (!ACCEPT_PHASES.includes(s.phase)) return
    publishAccepted(pruneAcceptance(s.accepted, s.players))
    checkAllAccepted()
  }

  function handle(msg, fromId) {
    if (msg.type === EVT.ACCEPT) accept(fromId)
    if (msg.type === EVT.CLUE) submitClue(fromId, msg.word)
    if (msg.type === EVT.READY) submitReady(fromId)
    if (msg.type === EVT.VOTE) submitVote(fromId, msg.target)
    if (msg.type === EVT.GUESS) submitGuess(fromId, msg.word)
  }

  return {
    startRules, startRound, accept, submitClue, submitReady,
    submitVote, submitGuess, onPlayersChanged, handle, closeRoom
  }
}