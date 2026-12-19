export const scoreBadgeView = (s) => {
  const me = s.scores[s.selfId] || { moleScore: 0, crewScore: 0 }
  return `
    <div class="score-badge">
      <span>Mole ${me.moleScore}</span>
      <span class="sep">·</span>
      <span>Crew ${me.crewScore}</span>
    </div>`
}