import type { ReadingStyle } from './types'

// Theme token maps: background color and text color injected directly into the
// ePub iframe so the reading surface matches the app shell's active theme.
// Mirrors --bg-app and --text-primary in assets/main.css.
export const THEME_TOKENS = {
  light: { bg: '#ffffff', fg: '#0a0a0a' },
  paper: { bg: '#ececec', fg: '#0a0a0a' },
  dark: { bg: '#181818', fg: '#ededed' },
  oled: { bg: '#000000', fg: '#f2f2f2' },
  night: { bg: '#000000', fg: '#a8947f' },
  sepia: { bg: '#e8dfcb', fg: '#2e2218' },
  'sepia-dark': { bg: '#1c1611', fg: '#efe6d5' },
  eink: { bg: '#ffffff', fg: '#000000' },
  'eink-dark': { bg: '#000000', fg: '#ffffff' },
} as const

/** The signal colour, for marks drawn inside the book. Mirrors --accent-color. */
export const SIGNAL_COLOR = '#e8522a'

/** Themes that render light text on a dark surface. */
export const DARK_THEMES = new Set<ReadingStyle['theme']>([
  'dark',
  'oled',
  'night',
  'sepia-dark',
  'eink-dark',
])

export function isDarkTheme(theme: ReadingStyle['theme']): boolean {
  return DARK_THEMES.has(theme)
}
