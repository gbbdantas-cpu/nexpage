# Design

**The idea:** NexPage is "the next page". The website is dark, and white is kept for that page: the lit wall in the hero picture, the "Start a project" buttons, the service row under the pointer, and at the end the enquiry form, which is a blank white sheet.

## Rules

- Nothing moves: no transitions, keyframes, smooth scrolling or movement on hover. States change instantly.
- No colour besides the palette. The one exception is a dark red for form errors.
- Square corners, one-pixel rules, no shadows, no cards.
- Rules and pictures run to the edges of the screen; text keeps the side margin.
- Every section has its own composition. Do not reuse one section's layout for another.
- The reference website is inspiration for restraint and order only. Its centred hero, `//` labels, icon tiles, card grids and rounded blue buttons must not come back.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#080808` | Page |
| `--bg-2` | `#101010` | Staircase, phone menu, picture page |
| `--surface` | `#161616` | Text page of the opening spread |
| `--line` | `#252525` | Rules |
| `--text` | `#f5f5f5` | Text, and the white page |
| `--text-2` | `#929292` | Secondary text on dark, 6.4:1 on the page |
| `--ink-2` | `#565656` | Secondary text on white |

## Type

Special Gothic, one variable file, regular weight throughout. Hierarchy comes from size, not weight. Headings are tightly spaced: hero 46 to 120 px, section titles 44 to 88 px, studio statement up to 192 px. Body text is 17 px.

## Wordmark

"NexPage" in Special Gothic, with the N cut into three sheets by two thin slits. The hero picture shows the same N built as three standing walls. The favicon is the N alone. Drawn in `src/ui/Brand.tsx`.

## Compositions

| Section | Composition |
| --- | --- |
| Header | One ruled line of square cells; the last one is white and touches the corner |
| Hero | Text on the left with an indented foot; the picture fills the right edge |
| Expertise | Numbered rows ruled from edge to edge |
| Selected work | An open spread: picture page and text page. Empty, it shows a layout waiting for its picture |
| Process | A staircase of six steps; on narrower screens it lies on its side |
| Studio | A statement across the full width, a panoramic picture, then text beside a list |
| Contact | Large title on dark, the form on the white sheet |
| Footer | One line of links, then the wordmark across the full width |

Layout changes at 1240, 1180 (menu button), 900 and 640 px.
