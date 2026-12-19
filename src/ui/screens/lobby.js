import { $, esc } from '../dom.js'
import { playerListView } from '../components/playerList.js'
import { MIN_PLAYERS, MAX_PLAYERS } from '../../config.js'

export const view = (s) => {
  const link = `${location.origin}${location.pathname}?room=${s.code}`
  const startBtn = `<button id="go" ${s.players.length < MIN_PLAYERS ? 'disabled' : ''}>Start game (min ${MIN_PLAYERS})</button>`
  return `
    <h1>Room ${esc(s.code)}</h1>
    <p>Share this link:<br /><small>${esc(link)}</small></p>
    ${playerListView(s.players, s.selfId)}
    <p>${s.players.length}/${MAX_PLAYERS} players</p>
    ${s.isHost ? startBtn : '<p>Waiting for host...</p>'}`
}

export function bind(actions) {
  $('go')?.addEventListener('click', () => actions.startGame())
}