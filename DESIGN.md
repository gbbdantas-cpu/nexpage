# Design

**The idea:** seen from its edge, a page is a line. Everything on the NexPage website is drawn with that line: the open book behind the hero, the N of the logo, the drawing in About, the borders of the cards and the underline of every link.

## Rules

- One idea, few elements. If something is not a line, a page or a word, it is probably not needed.
- Black, white and grey only. Errors are marked with a white border, a sign and a sentence, not with colour.
- Thin borders, corners of 8 px (controls) or 12 px (pages), no shadows, gradients or glows.
- Hierarchy comes from size and grey, not from weight. Titles stay modest.
- Section titles stand on the left. Only the hero is centred, and only the hero has a small label.
- The reference website is inspiration for restraint and order only. Its grid with a blue glow, `//` labels, coloured icon tiles, numbers and heavy titles must not appear here.

## Palette

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#080808` | Page, form fields |
| `--soft` | `#111111` | Contact, dark buttons, a card under the pointer |
| `--line` | `#252525` | Borders and dividers |
| `--field` | `#66666e` | Edge of the form fields, at least 3.3:1 on both sides, so that people see where to type |
| `--text` | `#ffffff` | Text and drawings |
| `--muted` | `#a1a1aa` | Secondary text, 7.8:1 on the page |

## Type

Manrope, one variable file. Titles are medium weight and closely spaced: hero up to 68 px, section titles 30 to 44 px. Body text is 17 px. Names of cards and the white button are semibold.

## Logo

An N drawn by a page being turned: it leaves the left edge, crosses as the diagonal and arrives at the right edge. The two thin wedges are the page halfway. The drawing in About is the same movement with every position kept. The logo is in `src/ui/Logo.tsx`, the favicon in `public/favicon.svg`.

## Sections

| Section | Composition |
| --- | --- |
| Header | Logo, links and controls on one line; a border appears once the page moves under it |
| Hero | Centred text above an open book seen from its edge |
| About | Text on the left, the turning page on the right |
| Services | Four upright pages with an icon at the top and text at the foot |
| Projects | Empty: a pile of blank pages. With projects: screenshots, two per row |
| Contact | The one lighter band, text beside the form |
| Footer | Logo, links and copyright |

The layout changes at 1040 (four cards), 860 (menu button, form below its text), 640 (About in one column) and 560 px (cards in one column).

## Motion

Everything moves like paper: quick at first, then settling. One easing for all of it, `cubic-bezier(0.16, 1, 0.3, 1)`, and 200 to 600 ms per movement.

| Where | What |
| --- | --- |
| Hero | The book opens, the words of the title rise from behind their line, text and buttons follow |
| Behind the hero | Three pages are always being turned, 14 seconds each. They stop when the hero is off screen |
| Sections | Titles rise word by word, text fades in 20 px lower and moves up, once |
| About | A bright line sweeps across and leaves the drawing behind |
| Services | Cards arrive one after the other. Under the pointer, the corner folds and the icon moves by 2 to 5 px |
| Projects | The blank pages slide out from behind the first one |
| Links | An underline is drawn from the left and leaves to the right |
| Buttons | The other side is turned over them, black for white |
| Menu | Unfolds from the header |

- CSS does what has only two states or repeats. Motion for React does entrances, order and exits.
- Nothing follows the pointer or the scroll position, and scrolling is the browser's own.
- With "reduce motion" switched on, things fade in where they are, the book stands still and links jump to their section.
- On phones the book moves in 30 steps a second. A step is about one pixel there, and it costs half as much.
