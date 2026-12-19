import { esc } from '../dom.js'

export const view = (s) => `
  <h1>Room ${esc(s.code)}</h1>
  <p>${s.isHost ? 'Creating room...' : 'Looking for the host... (up to 15 seconds)'}</p>`