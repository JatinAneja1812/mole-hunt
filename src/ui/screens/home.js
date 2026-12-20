import { $, esc } from '../dom.js'

const title = 'MOLE HUNT'
  .split('')
  .map((ch, i) => (ch === ' ' ? '<span class="gap"></span>' : `<span style="--i:${i}">${ch}</span>`))
  .join('')

const sparkles = Array.from({ length: 12 }, (_, i) =>
  `<i style="--x:${(i * 83) % 100}%;--s:${6 + (i % 4) * 4}px;--d:${(i % 6) * 0.9}s;--t:${7 + (i % 5)}s"></i>`).join('')

const hole = (cls, delay) => `
  <div class="hole ${cls}" style="--dl:${delay}s">
    <div class="mole">
      <i class="ear l"></i><i class="ear r"></i>
      <i class="eye l"></i><i class="eye r"></i>
      <i class="nose"></i>
    </div>
    <div class="dirt"></div>
  </div>`

export const view = (s) => `
  <section class="home">
    <div class="sparkles">${sparkles}</div>

    <div class="mole-row">
      ${hole('small', 1.2)}
      ${hole('big', 0)}
      ${hole('small', 2.4)}
    </div>

    <h1 class="logo">${title}</h1>
    <p class="tagline">Find the Mole before they fool you</p>

    <p class="err" id="err">${esc(s.error)}</p>

    <div class="home-card">
      <label for="name">Your name</label>
      <input id="name" placeholder="e.g. Amy" maxlength="14" value="${esc(s.name)}" autocomplete="off" />

      <label for="code">Room code <span>· only to join</span></label>
      <input id="code" class="code-input" placeholder="ABCD" maxlength="4" value="${esc(s.joinCode)}" autocomplete="off" autocapitalize="characters" />

      <div class="btn-row">
        <button id="create" class="home-btn primary">🎮 Create room</button>
        <button id="join" class="home-btn secondary">🚪 Join room</button>
      </div>
    </div>
    <div class="home-credit">Made with 💜 by <b>Jatin Aneja</b></div>
  </section>`

export function bind(actions) {
  const err = $('err')
  const showError = (m) => {
    err.textContent = m
    err.classList.remove('shake')
    void err.offsetWidth
    err.classList.add('shake')
  }
  const getName = () => $('name').value.trim()
  const getCode = () => $('code').value.trim().toUpperCase()

  const sync = () => $('join').parentElement.classList.toggle('has-code', getCode().length === 4)
  $('code').addEventListener('input', sync)
  sync()

  $('create').onclick = () => {
    const name = getName()
    if (!name) return showError('Please enter your name first.')
    actions.createRoom(name)
  }

  $('join').onclick = () => {
    const name = getName()
    const code = getCode()
    if (!name) return showError('Please enter your name first.')
    if (code.length !== 4) return showError('Enter the 4-letter room code from the host.')
    actions.joinRoom(name, code)
  }
}