/** Placing a table of contents on the length of a book. */
import type { ChapterMark, TocItem } from './types'

/** Depth-first, in reading order. */
export function flattenToc(items: TocItem[]): TocItem[] {
  return items.flatMap((item) => [item, ...flattenToc(item.subitems)])
}

/** Marks in reading order, one per distinct start: a part and its first chapter share one. */
export function chapterStarts(marks: ChapterMark[]): ChapterMark[] {
  return [...marks]
    .sort((a, b) => a.start - b.start)
    .filter((mark, i, all) => i === 0 || mark.start - all[i - 1].start > 1e-6)
}

/**
 * Index of the chapter at a position, or -1 before the first one. The renderer's
 * own answer wins, since several chapters can share one file.
 */
export function chapterAt(marks: ChapterMark[], progression: number, href?: string | null): number {
  const named = href ? marks.findIndex((mark) => mark.href === href) : -1
  if (named >= 0) return named
  let index = -1
  while (index + 1 < marks.length && marks[index + 1].start <= progression + 1e-6) index++
  return index
}
