let ac = null
let bus = null

const ctx = () => {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)()
    const master = ac.createGain()
    master.gain.value = 0.7
    const lp = ac.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 3200
    const comp = ac.createDynamicsCompressor()
    comp.threshold.value = -18
    comp.ratio.value = 6
    master.connect(lp).connect(comp).connect(ac.destination)
    bus = master
  }
  return ac
}
const out = () => { ctx(); return bus }

addEventListener('pointerdown', () => { try { ctx().resume() } catch {} }, { passive: true })

const done = new Set()
export const once = (key, fn) => {
  if (done.has(key)) return
  done.add(key)
  try { fn() } catch {}
}

let nbuf = null
const noiseBuffer = () => {
  const c = ctx()
  if (!nbuf) {
    nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
    const d = nbuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  return nbuf
}

function hit(t, dur, vol, type, freq, q = 0.7) {
  const c = ctx(), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  s.buffer = noiseBuffer()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f).connect(g).connect(out())
  s.start(t, Math.random() * 0.8)
  s.stop(t + dur + 0.05)
}

function note(type, f0, f1, t, dur, vol, cutoff = 3000) {
  const c = ctx(), o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur)
  f.type = 'lowpass'
  f.frequency.value = cutoff
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(f).connect(g).connect(out())
  o.start(t)
  o.stop(t + dur + 0.02)
}

function riser(t, dur, vol) {
  const c = ctx(), o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(130, t)
  o.frequency.exponentialRampToValueAtTime(700, t + dur)
  f.type = 'lowpass'
  f.frequency.value = 1800
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + dur)
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.15)
  o.connect(f).connect(g).connect(out())
  o.start(t)
  o.stop(t + dur + 0.2)
}

function snare(t, vol, bright = 1) {
  hit(t, 0.09, vol * 2.2, 'bandpass', 1700 * bright, 0.9)
  note('sine', 220, 150, t, 0.07, vol * 0.8, 1200)
}

function timp(t, vol, f = 100) {
  note('sine', f * 1.3, f, t, 0.45, vol, 600)
}

function swell(t, dur, vol) {
  const c = ctx(), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  s.buffer = noiseBuffer()
  f.type = 'bandpass'
  f.frequency.value = 4500
  f.Q.value = 0.4
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + dur)
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.1)
  s.connect(f).connect(g).connect(out())
  s.start(t, Math.random() * 0.5)
  s.stop(t + dur + 0.15)
}

const crash = (t) => {
  timp(t, 0.3, 80)
  ;[523, 659, 784, 1047].forEach((f, i) => note('sine', f, f, t + i * 0.03, 1.1, 0.07))
  hit(t, 1.4, 0.06, 'bandpass', 4500, 0.5)
}

export function drumroll(sec = 4) {
  const t0 = ctx().currentTime + 0.05
  riser(t0, sec, 0.04)
  swell(t0 + sec * 0.45, sec * 0.55, 0.05)

  let t = 0, n = 0
  while (t < sec - 0.05) {
    const p = t / sec
    const v = (0.02 + 0.14 * p * p) * (0.85 + Math.random() * 0.3) * (n % 2 ? 0.8 : 1)
    snare(t0 + t, v, 0.8 + p * 0.5)
    t += 0.16 * Math.pow(0.035 / 0.16, p)
    n++
  }

  let tt = 0
  while (tt < sec - 0.3) {
    const p = tt / sec
    timp(t0 + tt, 0.1 + 0.2 * p, 100 + p * 25)
    tt += 0.6 * Math.pow(0.2 / 0.6, p)
  }

  crash(t0 + sec)
}

const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319]
export const tick = (i = 0) => {
  const t = ctx().currentTime
  const f = PENTA[i % PENTA.length]
  note('sine', f, f, t, 0.3, 0.14)
  note('sine', f * 2, f * 2, t, 0.15, 0.04)
}

export const win = () => {
  const t = ctx().currentTime
  ;[523, 659, 784, 1047, 1319].forEach((f, i) => {
    note('triangle', f, f, t + i * 0.1, 0.45, 0.11, 2600)
  })
  ;[1047, 1319, 1568].forEach((f) => note('sine', f, f, t + 0.55, 1.0, 0.07))
}

export const lose = () => {
  const t = ctx().currentTime
  ;[[392, 370], [370, 349], [349, 330]].forEach(([a, b], i) =>
    note('triangle', a, b, t + i * 0.3, 0.32, 0.11, 1200))
  note('sine', 294, 220, t + 0.9, 1.0, 0.12, 900)
}

export const fanfare = () => {
  win()
  setTimeout(() => crash(ctx().currentTime), 550)
  setTimeout(win, 750)
}