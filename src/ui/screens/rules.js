import { $, esc } from '../dom.js'
import { RULEBOOK } from '../../game/rulebook.js'

const LAST = RULEBOOK.length // index of the final "ready" page
let shownPage = -1

const ruleSlide = (r) => `
  <div class="slide-icon">${esc(r.icon || '📌')}</div>
  <h2>${esc(r.title)}</h2>
  ${r.text ? `<p class="slide-text">${esc(r.text)}</p>` : ''}
  ${r.points ? `<ul class="rule-points">${r.points.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`

const chip = (p, accepted, selfId) => {
  const ok = accepted.includes(p.id)
  return `<li class="chip ${ok ? 'chip-ok' : ''}"><span>${ok ? '✓' : '…'}</span>${esc(p.name)}${p.id === selfId ? ' (you)' : ''}</li>`
}

const readySlide = (s) => `
  <div class="slide-icon">🚀</div>
  <h2>Ready to hunt?</h2>
  <p class="slide-text">The game starts when every player accepts.</p>
  <ul class="chips chips-center">${s.players.map((p) => chip(p, s.accepted, s.selfId)).join('')}</ul>
  <p class="slide-text">${s.accepted.length} of ${s.players.length} accepted</p>`

const dots = (page) =>
  Array.from({ length: LAST + 1 }, (_, i) =>
    `<button class="dot ${i === page ? 'dot-on' : ''}" data-page="${i}" aria-label="Page ${i + 1}"></button>`,
  ).join('')

export const view = (s) => {
  const page = Math.min(s.rulesPage, LAST)
  const onLast = page === LAST
  const iAccepted = s.accepted.includes(s.selfId)

  const action = onLast
    ? `<button id="accept" class="nav-btn accept" ${iAccepted ? 'disabled' : ''}>${iAccepted ? '✓ Accepted - waiting' : 'I accept the rules'}</button>`
    : `<button id="next" class="nav-btn">Next →</button>`

  return `
    <div class="pager">
      <header class="pager-top">
        <span class="eyebrow">Room ${esc(s.code)}</span>
        <span class="count">${page + 1} / ${LAST + 1}</span>
      </header>
      <main class="stage" id="stage">
        <section class="slide" id="slide">${onLast ? readySlide(s) : ruleSlide(RULEBOOK[page])}</section>
      </main>
      <nav class="dots">${dots(page)}</nav>
      <footer class="pager-nav">
        <button id="prev" class="nav-btn ghost" ${page === 0 ? 'disabled' : ''}>← Back</button>
        ${action}
      </footer>
    </div>`
}

export function bind(actions, s) {
  const page = Math.min(s.rulesPage, LAST)
  const go = (n) => actions.goRulesPage(Math.max(0, Math.min(LAST, n)))

  $('prev').onclick = () => go(page - 1)
  $('next')?.addEventListener('click', () => go(page + 1))
  $('accept')?.addEventListener('click', () => actions.acceptRules())
  document.querySelectorAll('.dot').forEach((d) => (d.onclick = () => go(Number(d.dataset.page))))

  let startX = null
  const stage = $('stage')
  stage.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true })
  stage.addEventListener('touchend', (e) => {
    if (startX === null) return
    const dx = e.changedTouches[0].clientX - startX
    startX = null
    if (Math.abs(dx) > 50) go(dx < 0 ? page + 1 : page - 1)
  })

  if (shownPage !== page) $('slide').classList.add('enter')
  shownPage = page
}