import { EVT } from './events.js'

export function applyGameEvent(msg, { setState }) {
  switch (msg.type) {
    case EVT.ROUND:
      setState({ round: msg.round, roundNumber: msg.roundNumber })
      break
    case EVT.PHASE:
    case EVT.TURN: {
      const { type, ...patch } = msg
      setState(patch)
      break
    }
    case EVT.RULES_UPDATE:
      setState({ accepted: msg.accepted })
      break
  }
}