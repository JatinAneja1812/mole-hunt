import { MIN_PLAYERS } from '../config.js'

export const addAcceptance = (accepted, id, players) =>
  players.some((p) => p.id === id) && !accepted.includes(id) ? [...accepted, id] : accepted

export const pruneAcceptance = (accepted, players) =>
  accepted.filter((id) => players.some((p) => p.id === id))

export const everyoneAccepted = (players, accepted) =>
  players.length >= MIN_PLAYERS && players.every((p) => accepted.includes(p.id))