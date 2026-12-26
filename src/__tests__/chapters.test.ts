import { describe, it, expect } from 'vitest'
import { chapterAt, chapterStarts, flattenToc } from '../readers/chapters'

const mark = (href: string, start: number) => ({ label: href, href, start })

describe('chapter map', () => {
  it('flattens nested contents in reading order', () => {
    const toc = [
      { label: 'Part', href: 'p', subitems: [{ label: 'One', href: 'a', subitems: [] }] },
      { label: 'Two', href: 'b', subitems: [] },
    ]
    expect(flattenToc(toc).map((item) => item.href)).toEqual(['p', 'a', 'b'])
  })

  it('keeps one mark per start, in order', () => {
    const marks = chapterStarts([mark('b', 0.5), mark('p', 0), mark('a', 0)])
    expect(marks.map((m) => m.href)).toEqual(['p', 'b'])
  })

  it('finds the chapter by position, preferring the name the renderer gives', () => {
    const marks = [mark('a', 0.1), mark('b', 0.5)]
    expect(chapterAt(marks, 0.05)).toBe(-1)
    expect(chapterAt(marks, 0.5)).toBe(1)
    expect(chapterAt(marks, 0.9, 'a')).toBe(0)
    expect(chapterAt(marks, 0.9, 'unlisted')).toBe(1)
  })
})
