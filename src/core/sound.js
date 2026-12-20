const KEY = 'molehunt-sound'
const SOFT_PHASES = ['home', 'connecting', 'lobby']
const STEP = 0.3
const hz = (m) => 440 * 2 ** ((m - 69) / 12)

const BARS = [
  { bass: 48, arp: [60, 64, 67], mel: [76, -1, 72, -1, 74, 76, -1, -1] },
  { bass: 45, arp: [60, 64, 69], mel: [72, -1, 69, -1, 72, 74, -1, -1] },
  { bass: 53, arp: [60, 65, 69], mel: [77, -1, 76, -1, 72, -1, 69, -1] },
  { bass: 43, arp: [59, 62, 67], mel: [74, -1, 71, -1, 67, -1, -1, -1] },
]
const ARP_PATTERN = [0, 1, 2, 1, 0, 1, 2, 1]

let ctx = null
let master = null
let timer = null
let next = 0
let step = 0
let unlocked = false
let muted = localStorage.getItem(KEY) === 'off'
let btn = null
let getPhase = () => 'home'

function setup() {
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain()
  master.gain.value = 0

  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 2200

  const delay = ctx.createDelay()
  delay.delayTime.value = STEP * 1.5
  const fb = ctx.createGain()
  fb.gain.value = 0.3
  const wet = ctx.createGain()
  wet.gain.value = 0.28

  master.connect(lp)
  lp.connect(ctx.destination)
  lp.connect(delay)
  delay.connect(fb).connect(delay)
  delay.connect(wet).connect(ctx.destination)
}

function tone(freq, t, dur, vol, bell = false) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  g.connect(master)

  const o = ctx.createOscillator()
  o.type = 'sine'
  o.frequency.value = freq
  o.connect(g)
  o.start(t)
  o.stop(t + dur + 0.05)

  if (bell) {
    const o2 = ctx.createOscillator()
    const g2 = ctx.createGain()
    o2.type = 'sine'
    o2.frequency.value = freq * 2
    g2.gain.value = 0.25
    o2.connect(g2).connect(g)
    o2.start(t)
    o2.stop(t + dur + 0.05)
  }
}

function playStep(t) {
  const bar = BARS[Math.floor(step / 8) % BARS.length]
  const pos = step % 8

  if (pos === 0 || pos === 4) tone(hz(bar.bass), t, 1.1, 0.13)
  tone(hz(bar.arp[ARP_PATTERN[pos]]), t, 0.5, 0.045)
  if (bar.mel[pos] > 0) tone(hz(bar.mel[pos]), t, 0.9, 0.1, true)
}

function schedule() {
  while (next < ctx.currentTime + 0.3) {
    playStep(next)
    next += STEP
    step = (step + 1) % (BARS.length * 8)
  }
}

function start() {
  if (!ctx) setup()
  ctx.resume()
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.linearRampToValueAtTime(0.6, ctx.currentTime + 1.5)
  if (!timer) {
    next = ctx.currentTime + 0.05
    step = 0
    timer = setInterval(schedule, 100)
  }
}

function stop() {
  if (!ctx || !timer) return
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8)
  setTimeout(() => {
    if (master.gain.value < 0.01) { clearInterval(timer); timer = null }
  }, 1000)
}

function update() {
  const soft = SOFT_PHASES.includes(getPhase())
  if (btn) {
    btn.style.display = soft ? 'flex' : 'none'
    btn.textContent = muted ? '🔇' : '🔊'
  }
  if (unlocked && soft && !muted) start()
  else stop()
}

export function initSound({ getState, subscribe }) {
  getPhase = () => getState().phase
  btn = document.createElement('button')
  btn.className = 'sound-btn'
  btn.setAttribute('aria-label', 'Toggle sound')
  btn.onclick = () => {
    muted = !muted
    localStorage.setItem(KEY, muted ? 'off' : 'on')
    unlocked = true
    update()
  }
  document.body.appendChild(btn)

  const unlock = () => { unlocked = true; update() }
  window.addEventListener('pointerdown', unlock, { once: true })
  window.addEventListener('keydown', unlock, { once: true })

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    document.hidden ? ctx.suspend() : update()
  })

  subscribe(update)
  update()
}