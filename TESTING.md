# Testing report

Last run: 24 December 2026, on the production build, in Microsoft Edge on Windows 11.

## Run the checks

```powershell
npm run build
npm test
```

`npm test` runs `scripts/qa/site.mjs` and then `scripts/qa/form-modes.mjs`, about 35 seconds together. `node scripts/qa/shots.mjs --sizes=1440x900,390x844 --lang=pt-BR` saves full-page pictures to `scripts/qa/.out/`.

## Website: 82 of 82 passed

The build is served from a sub-folder and compressed, as on GitHub Pages.

| Area | What is checked |
| --- | --- |
| Layout | Nothing overflows, breaks or overlaps at 16 widths from 320 to 1920 px, in all three languages; the hero buttons stay on the screen of a phone held sideways |
| Motion | The book turns and rests while off screen; cards arrive one after the other; every section ends fully visible; no single movement is longer than 600 ms; hover on cards, links and buttons; no canvas, video, WebGL or 3D, particle and scroll libraries |
| Reduced motion | The first screen stands still, links jump without gliding, cards fade in where they are, everything is visible |
| Navigation | Every header, hero and footer link; the marked section; smooth scrolling; links straight to a section; the reading position after a reload; the skip link; Tab through every control with a visible focus ring |
| Phone menu | Opens, closes on a choice, on Escape, on a tap beside it and on a wider screen; quick taps; touch targets of at least 44 px |
| Languages | English by default; text, title, description and page language change; the choice survives a reload, also from a link to one language; changing it anywhere hides nothing; nothing stays in English |
| Services | Four complete cards; the form offers the same services |
| Projects | "Projects coming soon."; the gallery with one and three sample entries that exist only in the test |
| Form | Required fields, email format, error focus, the "not connected" message, copying the enquiry, keeping the text when the language changes |
| Page | Metadata, relative paths, heading order, titles read as one sentence by screen readers, size, no console errors |

## Form sending: 17 of 17 passed

Formspree's replies are staged on this computer, so nothing was sent to it. Covered: accepted, server error, no connection, unknown form, too many requests, a refused field, the spam trap, pressing the button repeatedly, and the email app alternative. Success only appears after an accepted reply, and the text is kept when sending fails.

## Speed

| Measured with | Phone | Desktop |
| --- | --- | --- |
| Lighthouse: Performance | 99 to 100 | 100 |
| Lighthouse: Accessibility, Best Practices, SEO | 100 | 100 |
| Largest text visible (Lighthouse) | 0.8 s | 0.2 s |
| Layout shift | 0 | 0 |
| Scrolling through the page | 93 to 95 frames a second | 96 to 97 frames a second |

Local and simulated: the phone is a phone-sized window with a processor slowed down four times, on a 100 Hz screen. Real devices were not measured. The first visit downloads about 140 KB.

## Other checks

- **Accessibility:** axe-core found no violations in 18 situations: five combinations of width and language, each at rest, with form errors and with a message, and the open menu.
- **Compared with the inspiration website:** both were photographed at 1440 px and viewed side by side. The order of the header, the centred hero and the four cards are set by the brief. Typeface, colour, drawings, cards, titles and the other sections have nothing in common.
- **Clean install:** `npm ci` and `npm run build` pass in a fresh copy of the project, with 0 known vulnerabilities.

## Not tested

- A real submission through Formspree. It needs the form's address first; see "Connect Formspree" in the README.
- The GitHub workflow on GitHub itself.
- Firefox, Safari, and real phones or tablets. Their sizes were imitated in Edge.
- The Portuguese and French texts have not been read by a native speaker.
