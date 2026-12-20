import { $, esc } from '../dom.js'
import { playerListView } from '../components/playerList.js'
import { MIN_PLAYERS, MAX_PLAYERS } from '../../config.js'

export const view = (s) => {
  const link = `${location.origin}${location.pathname}?room=${s.code}`
 const startBtn = `<button id="go" class="home-btn primary" ${s.players.length < MIN_PLAYERS ? 'disabled' : ''}>🎮 Start game (min ${MIN_PLAYERS})</button>`
  
  return `
    <section class="lobby">
     
      <h1>Room ${esc(s.code)}</h1>
      <p>Share this link:<br /><small>${esc(link)}</small></p>
      ${playerListView(s.players, s.selfId)}
      <p>${s.players.length}/${MAX_PLAYERS} players</p>
      ${s.isHost ? startBtn : '<p>Waiting for host...</p>'}
       <button id="back" class="back-btn">← ${s.isHost ? 'Close room' : 'Leave'}</button>
    </section>
    
    `
}

export function bind(actions, s) {
  $('go')?.addEventListener('click', () => actions.startGame())
  $('back')?.addEventListener('click', () => {
    if (s?.isHost && !confirm('Close the room? Everyone will go back home.')) return
    actions.leaveRoom()
  })
}