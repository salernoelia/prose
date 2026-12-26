# Prose style guide

Black and white, one orange signal. Large grotesk type, square surfaces, one hairline
between things, and data drawn as ticks, bars and steps. Tokens and shared classes live in
`src/assets/main.css`; this file says how to use them.

## Principles

- **Words, not icons.** Controls are labelled. The only glyphs are the back arrow, the
  previous and next chevrons, and the minus and plus steppers.
- **Lines, not cards.** Regions are split by a 1px line. No shadows, blur or gradients on
  surfaces.
- **Square surfaces, round actions.** Buttons and segmented controls are pills. Everything
  else has square corners.
- **Orange is a signal.** Use it for small marks: today, progress, the focus book, the current tab, the text caret, a pending
  error. Never as a button fill or a large background. Text on orange is white.
- **One primary action per screen**, a solid ink pill.
- **Targets are at least 44px** in both directions.

## Type

- UI: Schibsted Grotesk Variable (`--font-sans`).
- Book text: Literata (`--font-serif`), or the reader's chosen typeface.

| Class       | Size    | Use                                    |
| ----------- | ------- | -------------------------------------- |
| `t-title`   | 40px    | Screen titles                          |
| `t-heading` | 20px    | Section headings                       |
| `t-label`   | 13px    | Control labels, emphasis in small text |
| `t-meta`    | 13px    | Secondary information, muted           |
| `t-caption` | 11px    | Axis labels and captions, muted        |
| `t-num`     | by size | Large numerals                         |

Onboarding headlines are two-tone: the lead sentence in ink, the rest muted. Text is left
aligned.

## Colour

Components use the Tailwind names, never hex values: `page`, `card`, `line`, `edge`, `ink`,
`mute`, `signal`, `on-signal`.

| Theme      | Page      | Ink       |
| ---------- | --------- | --------- |
| White      | `#ffffff` | `#0a0a0a` |
| Grey       | `#ececec` | `#0a0a0a` |
| Sepia      | `#e8dfcb` | `#2e2218` |
| Sepia dark | `#1c1611` | `#efe6d5` |
| Dark       | `#181818` | `#ededed` |
| Black      | `#000000` | `#f2f2f2` |

The signal is `#e8522a`. The night and e-ink token sets exist in CSS but are not offered in
the theme grid. Reader page colours are in `src/readers/themes.ts` and must match.

Fallback covers (books without an image) are black, white or grey, fixed by the book id.

## Components

Reuse `src/components/ui/`: `TickBar` (progress), `SegmentedControl` (one of a few), `TabRow`
(views and filters), `ThemeGrid`, `AppSlider`, `BigNumber`, `BookCover`, `FluteGoal` (the
daily goal numeral), `SectionBlock`, `PageHeader`. Shared classes: `btn`, `btn-solid`,
`btn-line`, `btn-lg`, `field`, `row-link`, `section`, `hairline-b`.

PrimeVue supplies behaviour (drawer, dialog, menu, select, slider). Its overrides are in
`main.css`: square, no shadows, ink controls.

## Layout

- Phone first: a bottom bar with four sections. From `md` up, a top bar.
- From `lg` up, Home has three columns, Stats and Settings use a grid, and onboarding puts
  the step on the left and its picture on the right.
- The reader keeps the page clear of its controls, so the controls never cover text and
  showing them never repaginates. Do not add a row to the dock without raising that inset.

## Motion

Motion explains where something came from. Durations are `--dur-1` to `--dur-4` (120, 240,
420, 800ms); easing is `--ease-spring`.

- Views rise in with a stagger (`rise` with `--i`).
- Vue transitions: `page`, `fade`, `sheet-up`, `pop`, `shuffle`.
- Numbers count up, bars grow and ticks fill on arrival (`src/composables/useMotion.ts`).
- Opening a book flies its cover into the reader.
- All of it is off under `prefers-reduced-motion` and in the e-ink themes.

## Writing

Short, specific, sentence case. No em dashes, no emojis. Name the thing the button does
("Import a book", "Set as focus book").
