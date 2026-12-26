/** The choices offered for reading typography, shared by the reader, Settings and setup. */
import type { TextAlign } from '../ipc/types'

export const FONT_OPTIONS: { value: string; label: string }[] = [
  { value: 'Literata', label: 'Literata' },
  { value: 'Georgia', label: 'Georgia' },
  { value: 'Inter', label: 'Inter' },
  { value: 'Outfit', label: 'Outfit' },
]

export const ALIGN_OPTIONS: { value: TextAlign; label: string }[] = [
  { value: 'left', label: 'Left' },
  { value: 'justify', label: 'Justify' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
]

export const FONT_SIZE = { min: 12, max: 48 }
export const LINE_HEIGHT = { min: 1, max: 3 }
export const MARGIN = { min: 0.5, max: 3 }
export const GOAL_OPTIONS = [10, 20, 30, 45].map((minutes) => ({
  value: minutes,
  label: `${minutes} min`,
}))
