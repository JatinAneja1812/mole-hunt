export const scoreBadgeView = (s) => {
  const me = (s.scores && s.scores[s.selfId]) || {}
  return `
    <div class="score-badge">
      <span>Mole ${me.mole || 0}</span>
      <span class="sep">·</span>
      <span>Crew ${me.crew || 0}</span>
    </div>`
}