import { esc } from '../dom.js'

const item = (p, selfId) =>
  `<li><b>${p.seat}</b> ${esc(p.name)}${p.id === selfId ? ' (you)' : ''}</li>`

export const playerListView = (players, selfId) =>
  `<ul class="player-list">${players.map((p) => item(p, selfId)).join('')}</ul>`