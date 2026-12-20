import { EVT } from './events.js'

export function applyGameEvent(msg, { setState, onClosed }) {
  switch (msg.type) {
    case EVT.ROUND:
      setState({ round: msg.round, roundNumber: msg.roundNumber })
      break
    case EVT.PHASE:
    case EVT.TURN: {
      const { type, endsIn, ...patch } = msg
      if (endsIn != null) patch.phaseEndsAt = Date.now() + endsIn
      setState(patch)
      break
    }
    case EVT.RULES_UPDATE:
      setState({ accepted: msg.accepted })
      break
    case EVT.CLOSED:
      onClosed?.()
      break
  }
}