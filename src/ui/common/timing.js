export function timing(s, total) {
  const end = s.phaseEndsAt || Date.now() + total * 1000
  const left = Math.max(0, end - Date.now())
  const elapsed = Math.min(total * 1000, Math.max(0, total * 1000 - left))
  return { left, elapsed, vars: `--t:${total}s;--d:-${elapsed}ms` }
}