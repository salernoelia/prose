// `BookRenderer` implementations (foliate-js for ePub, pdf.js for PDF) and the
// registry that selects one by the format Rust reports.
export type {
  Annotatable,
  ChapterMapped,
  ChapterMark,
  BookRenderer,
  JumpHistory,
  Locator,
  ReadingStyle,
  TextSelection,
  ViewportRect,
  TocItem,
  Zoomable,
} from './types'
export { hasJumpHistory, isAnnotatable, isChapterMapped, isZoomable } from './types'
export { chapterAt } from './chapters'
export { createRenderer } from './registry'
