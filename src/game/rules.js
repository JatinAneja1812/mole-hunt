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