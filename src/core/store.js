const listeners = new Set()

const roomFromUrl = () =>
  (new URLSearchParams(location.search).get('room') || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 4)

const state = {
  phase: 'home', // home | connecting | lobby  (game phases come later)
  error: '',
  name: '',
  code: '',
  joinCode: roomFromUrl(),
  isHost: false,
  selfId: '',
  players: [],
  accepted: [],  // ids of players who accepted the rulebook
  rulesPage: 0,
  scores: {},   // id -> { moleScore, crewScore, crewRounds, ... }
  round: null,       // { round, moleId, category, word } for the current round
  roundNumber: 0,    // 1..3
  usedMoles: [],     // host only: players who have already been Mole
  usedWords: [],     // host only: words already played
  lap: 1,
  turnOrder: [],   // player ids in join (seat) order
  turnIndex: 0,
  clues: [],       // { id, lap, word }
  voted: [],   // ids who have voted (no targets)
  votes: {},   // voterId -> targetId, filled at drum roll
  tally: {},   // targetId -> vote count
  ready: [],   // ids who tapped "Ready to vote"
  caught: false,
  result: null,   // end-of-round summary
  phaseEndsAt: 0,
}

export const getState = () => state

export function setState(patch) {
  Object.assign(state, patch)
  listeners.forEach((fn) => fn(state))
}

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}