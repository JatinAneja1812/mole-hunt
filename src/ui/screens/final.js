import { esc } from '../dom.js'
import { finalAwards } from '../../game/rules.js'
import { once, fanfare } from '../common/sound.js'

export const view = (s) => {
  const { rows, bestMole, bestCrew, avg } = finalAwards(s.players, s.scores)
  const confetti = Array.from({ length: 24 }, (_, i) =>
    `<i style="--x:${(i * 41) % 100}%;--d:${(i % 8) * 0.35}s;--h:${(i * 47) % 360}"></i>`).join('')

  const table = [...rows]
    .sort((a, b) => b.mole + b.crew - (a.mole + a.crew))
    .map((r) => `
      <li class="fin-row">
        <span class="fin-name">${esc(r.p.name)}</span>
        <span>Mole ${r.mole}</span>
        <span>Crew avg ${avg(r).toFixed(1)}</span>
      </li>`).join('')

  return `
    <section class="scr final">
      <div class="confetti">${confetti}</div>
      <h1 class="fin-title">Game over!</h1>
      <div class="awards">
        <div class="award mole">
          <small>🕳️ Best Mole</small>
          <b>${esc(bestMole?.p.name || '—')}</b>
          <span>${bestMole?.mole ?? 0} Mole points</span>
        </div>
        <div class="award crew">
          <small>🔍 Best Crew</small>
          <b>${esc(bestCrew?.p.name || '—')}</b>
          <span>${bestCrew ? avg(bestCrew).toFixed(1) : '0.0'} avg per round</span>
        </div>
      </div>
      <ul class="fin-list">${table}</ul>
      <footer class="sum-foot"><button id="lobby-btn" class="ready-btn">Back to lobby</button></footer>
    </section>`
}

export function bind(actions, s) {
  once(`final-${s.code}`, fanfare)
  document.getElementById('lobby-btn')?.addEventListener('click', () => actions.backToLobby())
}