import './style.css'
import { createNet, makeCode, selfId, MAX_PLAYERS } from './network.js'

const app = document.getElementById('app')
let net = null

const urlCode = (new URLSearchParams(location.search).get('room') || '')
  .toUpperCase()
  .replace(/[^A-Z]/g, '')
  .slice(0, 4)

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

function home(error = '') {
  app.innerHTML = `
    <h1>MOLE HUNT</h1>
    <p class="err" id="err">${esc(error)}</p>
    <label>Your name (everyone needs one)</label>
    <input id="name" placeholder="e.g. Amy" maxlength="14" />
    <div class="card">
      <label>Host a game</label>
      <button id="create">Create room</button>
    </div>
    <p class="or">- or -</p>
    <div class="card">
      <label>Join a friend's game</label>
      <input id="code" placeholder="4-letter room code" maxlength="4" value="${urlCode}" />
      <button id="join">Join room</button>
    </div>`

  const err = (m) => (document.getElementById('err').textContent = m)
  const getName = () => document.getElementById('name').value.trim()

  document.getElementById('create').onclick = () => {
    const name = getName()
    if (!name) return err('Please enter your name first.')
    start(makeCode(), name, true)
  }

  document.getElementById('join').onclick = () => {
    const name = getName()
    const code = document.getElementById('code').value.trim().toUpperCase()
    if (!name) return err('Please enter your name first.')
    if (code.length !== 4) return err('Enter the 4-letter room code from the host.')
    start(code, name, false)
  }
}

function start(code, name, isHost) {
  app.innerHTML = `<h1>Room ${code}</h1><p>${
    isHost ? 'Creating room...' : 'Looking for the host... (up to 25 seconds)'
  }</p>`
  net = createNet({
    code,
    name,
    isHost,
    onLobby: (players) => lobby(code, players),
    onMessage: (msg) => console.log('msg', msg),
    onError: (e) => {
      net?.leave()
      net = null
      home(e)
    },
  })
}

function lobby(code, players) {
  const link = `${location.origin}${location.pathname}?room=${code}`
  app.innerHTML = `
    <h1>Room ${code}</h1>
    <p>Share this link:<br/><small>${esc(link)}</small></p>
    <ul>${players
      .map((p) => `<li><b>${p.seat}</b> ${esc(p.name)}${p.id === selfId ? ' (you)' : ''}</li>`)
      .join('')}</ul>
    <p>${players.length}/${MAX_PLAYERS} players</p>
    ${
      net?.isHost
        ? `<button id="go" ${players.length < 4 ? 'disabled' : ''}>Start game (min 4)</button>`
        : '<p>Waiting for host...</p>'
    }`
}

home()