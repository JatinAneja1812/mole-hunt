import { WORDS } from './words.js'

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

// players: [{id, name}], usedMoles: [ids], usedWords: [words]
export function dealRound({ players, usedMoles = [], usedWords = [], round }) {
  const candidates = players.filter((p) => !usedMoles.includes(p.id))
  const mole = pick(candidates.length ? candidates : players)

  const category = pick(Object.keys(WORDS))
  const pool = WORDS[category].filter((w) => !usedWords.includes(w))
  const word = pick(pool.length ? pool : WORDS[category])

  return { round, moleId: mole.id, category, word }
}

// lowercase, strip accents/punctuation/spaces, drop a simple plural "s"
export function normalizeWord(w) {
  let t = String(w || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
  if (t.length > 3 && t.endsWith('s')) t = t.slice(0, -1)
  return t
}

export const sameWord = (a, b) => {
  const x = normalizeWord(a)
  return x !== '' && x === normalizeWord(b)
}

// true if the word was already used as a real clue this round
export const isRepeat = (word, clues) =>
  clues.some((c) => c.word !== '—' && sameWord(c.word, word))

export function finalAwards(players, scores) {
  const rows = players.map((p) => ({
    p,
    mole: 0, crew: 0, crewRounds: 0, correct: 0, against: 0,
    ...(scores[p.id] || {}),
  }))
  const avg = (r) => (r.crewRounds ? r.crew / r.crewRounds : 0)
  const bestMole = [...rows].sort((a, b) => b.mole - a.mole || a.against - b.against)[0]
  const bestCrew = [...rows].sort((a, b) => avg(b) - avg(a) || b.correct - a.correct)[0]
  return { rows, bestMole, bestCrew, avg }
}