/** Words and buckets the charts share. Presentation only, derived from the session log. */

/** How a week went against the daily goal. */
export function weekWord(daysMet: number): string {
  if (daysMet >= 5) return 'Strong'
  if (daysMet >= 3) return 'Steady'
  if (daysMet >= 1) return 'Building'
  return 'Quiet'
}

/** Direction of a series, comparing its later half to its earlier half. */
export function trendWord(seconds: number[]): string {
  const half = Math.floor(seconds.length / 2)
  if (half === 0) return 'New'
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
  const before = mean(seconds.slice(0, half))
  const after = mean(seconds.slice(-half))
  if (after > before * 1.1) return 'Rising'
  if (after < before * 0.9) return 'Falling'
  return 'Steady'
}
