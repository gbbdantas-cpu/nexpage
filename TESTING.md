# Testing report

Last run: 24 December 2026, on the production build, in Microsoft Edge on Windows 11.

## Run the checks

```powershell
npm run build
npm test
```

`npm test` runs `scripts/qa/site.mjs` and then `scripts/qa/form-modes.mjs`. `node scripts/qa/shots.mjs --sizes=1440x900,390x844 --lang=pt-BR` saves full-page pictures to `scripts/qa/.out/`.

## Website: 57 of 57 passed

The build is served from a sub-folder, as on GitHub Pages.

| Area | What is checked |
| --- | --- |
| Layout | Nothing overflows at 15 widths from 320 to 1920 px, in all three languages |
| No motion | No transitions, animations, smooth scrolling, canvas or video; the picture is identical a second later; buttons and rows stay still under the pointer; no 3D or animation libraries |
| Navigation | Every header, hero and footer link, the section marked in the menu, direct links, the skip link, and Tab through every control with a visible focus ring |
| Phone menu | Opens, closes on a choice, on Escape and with its button; touch targets are at least 44 px high |
| Languages | English by default; text, title, description and page language change; the choice survives a reload |
| Expertise | Six complete rows; each link opens the form with its service chosen |
| Form | Required fields, email format, error focus, the "not connected" message, copying the enquiry |
| Work | The placeholder; the project spread with sample entries that exist only in the test |
| Page | Metadata, relative paths, heading order, size, pictures loaded in advance, no console errors |

## Form sending: 17 of 17 passed

Formspree's replies are staged on this computer, so nothing was sent to it. Covered: accepted, server error, no connection, unknown form, too many requests, a refused field, the spam trap, pressing the button repeatedly, and the email app alternative. Success only appears after an accepted reply, and the text is kept when sending fails.

## Compared with the inspiration website

Both websites were photographed at 1440 px and viewed side by side, section by section. Hero, services, work, about, contact and footer share no composition, component, typeface or colour accent with it. The header keeps the same order (name, links, button) because the brief sets it; its form is different: a ruled line of square cells.

## Other checks

- **Accessibility:** axe-core found no violations at 1440, 1024 and 390 px, one language each.
- **Lighthouse,** local, simulated phone and desktop: 100 for Performance, Accessibility, Best Practices and SEO on both.
- **Size:** the first visit downloads about 200 KB with compression, pictures included.
- **Clean install:** `npm ci` and `npm run build` pass in a fresh copy of the project, with 0 known vulnerabilities.

## Not tested

- A real submission through Formspree. It needs the form's address first; see "Connect Formspree" in the README.
- The GitHub workflow on GitHub itself.
- Firefox, Safari, and real phones or tablets. Phone and tablet sizes were imitated in Edge.
- The Portuguese and French texts have not been read by a native speaker.
