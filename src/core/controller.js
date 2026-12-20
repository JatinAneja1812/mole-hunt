import { setState, getState } from './store.js'
import { createSession, makeCode, selfId } from '../network/session.js'
import { createHost } from '../game/host.js'
import { applyGameEvent } from '../game/client.js'
import { EVT } from '../game/events.js'

let session = null
let host = null

const freshGame = () => ({
  round: null,
  roundNumber: 0,
  usedMoles: [],
  usedWords: [],
  lap: 1,
  turnOrder: [],
  turnIndex: 0,
  clues: [],
  scores: {},
  voted: [],   // ids who have voted (no targets)
  votes: {},   // voterId -> targetId, filled at drum roll
  tally: {},   // targetId -> vote count
  ready: [],   // ids who tapped "Ready to vote"
  caught: false,
  result: null,   // end-of-round summary
  phaseEndsAt: 0,
})

function resetToHome(error = '') {
  session?.leave()
  session = null
  host = null
  setState({
    phase: 'home', code: '', players: [], isHost: false,
    accepted: [], rulesPage: 0, error, ...freshGame(),
  })
}

export function createRoom(name) {
  connect(makeCode(), name, true)
}

export function joinRoom(name, code) {
  connect(code, name, false)
}

export function leaveRoom() {
  if (host) {
    host.closeRoom()                       // tells everyone the room is closed
    setTimeout(() => resetToHome(), 300)   // let the message go out first
  } else {
    resetToHome()
  }
}

export function startGame() {
  host?.startRules()
}

export function acceptRules() {
  if (host) return host.accept(selfId)
  session?.sendToHost({ type: EVT.ACCEPT })
}

export function sendClue(word) {
  if (host) return host.submitClue(selfId, word)
  session?.sendToHost({ type: EVT.CLUE, word })
}

export function goRulesPage(n) {
  setState({ rulesPage: n })
}

export function sendVote(target) {
  if (host) return host.submitVote(selfId, target)
  session?.sendToHost({ type: EVT.VOTE, target })
}

export function sendReady() {
  if (host) return host.submitReady(selfId)
  session?.sendToHost({ type: EVT.READY })
}

export function sendGuess(word) {
  if (host) return host.submitGuess(selfId, word)
  session?.sendToHost({ type: EVT.GUESS, word })
}

export function backToLobby() {
  setState({ phase: 'lobby', accepted: [], ...freshGame() })
}

function connect(code, name, isHost) {
  setState({
    phase: 'connecting',
    code,
    name,
    isHost,
    selfId,
    error: '',
    accepted: [],
    rulesPage: 0,
    ...freshGame(),
  })

  host = isHost
    ? createHost({ getState, setState, broadcast: (d) => session.broadcast(d) })
    : null

  session = createSession({
    code,
    name,
    isHost,
    onLobby: (players) => {
      const { phase } = getState()
      const next = phase === 'connecting' || phase === 'lobby' ? 'lobby' : phase
      setState({ phase: next, players: [...players] })
      host?.onPlayersChanged()
    },
    onGame: (msg, fromId) =>
      host
        ? host.handle(msg, fromId)
        : applyGameEvent(msg, {
            setState,
            onClosed: () => resetToHome('The host closed the room.'),
          }),
    onError: (message) => resetToHome(message),
  })
}