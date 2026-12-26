/** Display formatting shared by every screen. No domain logic here. */

/** "18 min", "3 h 10 min", "2 h". */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h > 0 && m > 0) return `${h} h ${m} min`
  if (h > 0) return `${h} h`
  return `${m} min`
}

/** "12 Dec", with the year only when it is not the current one. */
export function formatDay(ms: number, now: Date = new Date()): string {
  const date = new Date(ms)
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}

/** "Today, 08:12", "Yesterday, 22:40", "24 Dec, 21:15". */
export function formatMoment(ms: number, now: Date = new Date()): string {
  const date = new Date(ms)
  const time = date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === now.toDateString()) return `Today, ${time}`
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`
  return `${formatDay(ms, now)}, ${time}`
}

/** "Lewis Carroll" to "L. Carroll", keeping generational suffixes off the surname. */
export function shortAuthor(author: string | null): string {
  if (!author) return ''
  const parts = author.trim().split(/\s+/)
  if (parts.length <= 1) return author
  let last = parts.length - 1
  if (last > 0 && ['jr', 'jr.', 'sr', 'sr.', 'ii', 'iii', 'iv'].includes(parts[last].toLowerCase())) {
    last--
  }
  return `${parts[0].charAt(0).toUpperCase()}. ${parts[last]}`
}

/** Reading state of a book as a short word or percentage. */
export function progressLabel(progress: number): string {
  if (progress >= 1) return 'Read'
  if (progress <= 0) return 'Unread'
  return `${Math.max(1, Math.round(progress * 100))}%`
}
