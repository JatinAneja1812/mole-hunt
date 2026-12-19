import { $, esc } from '../dom.js'

export const view = (s) => `
  <h1>MOLE HUNT</h1>
  <p class="err" id="err">${esc(s.error)}</p>
  <label>Your name (everyone needs one)</label>
  <input id="name" placeholder="e.g. Amy" maxlength="14" value="${esc(s.name)}" />
  <div class="card">
    <label>Host a game</label>
    <button id="create">Create room</button>
  </div>
  <p class="or">- or -</p>
  <div class="card">
    <label>Join a friend's game</label>
    <input id="code" placeholder="4-letter room code" maxlength="4" value="${esc(s.joinCode)}" />
    <button id="join">Join room</button>
  </div>`

export function bind(actions) {
  const showError = (m) => ($('err').textContent = m)
  const getName = () => $('name').value.trim()

  $('create').onclick = () => {
    const name = getName()
    if (!name) return showError('Please enter your name first.')
    actions.createRoom(name)
  }

  $('join').onclick = () => {
    const name = getName()
    const code = $('code').value.trim().toUpperCase()
    if (!name) return showError('Please enter your name first.')
    if (code.length !== 4) return showError('Enter the 4-letter room code from the host.')
    actions.joinRoom(name, code)
  }
}