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