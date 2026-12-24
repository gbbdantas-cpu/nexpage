# NexPage

The NexPage portfolio website: one static page in English (default), Portuguese (Brazil) and French (Canada). Built with React, TypeScript and Vite. No animations and no server. It is made for GitHub Pages.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```powershell
npm install
npm run dev
```

The site opens at <http://localhost:5173>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site on your computer and shows changes as you save |
| `npm run build` | Checks the types and writes the finished site to `dist/` |
| `npm run preview` | Shows the finished build at <http://localhost:4173> |
| `npm test` | Checks the finished build. Uses the Edge already installed, or Chrome with `QA_CHANNEL=chrome` |

## Contact form

The form does what its settings allow, and never says a request was sent unless the form service confirmed it.

| Setting | What the button does |
| --- | --- |
| `VITE_FORM_ENDPOINT` | Sends the request from the page through Formspree |
| Only `VITE_CONTACT_EMAIL` | Opens the visitor's email app with the request written; the visitor presses send there |
| Neither | Says the form is not connected, and lets the visitor copy the text |

### Connect Formspree

1. Create an account at <https://formspree.io/register> with the address that should receive the requests, and confirm it from the email they send.
2. Choose **+ New Form** and give it a name, such as "NexPage enquiries".
3. Copy the form's address. It looks like `https://formspree.io/f/your-form-id`.
4. In the form's settings, turn **reCAPTCHA off**. Its check page does not work with a form that sends without leaving the website. Formspree's own spam filter stays on.
5. On your computer, copy `.env.example` to `.env.local` and paste the address after `VITE_FORM_ENDPOINT=`. Restart `npm run dev`, send yourself a request and check that it arrives.
6. On GitHub, add the same value as a repository variable (see "Publish").
7. Once the site is online, set **Restrict to Domain** in the Formspree project settings to your website's domain, for example `your-name.github.io`. After that, sending from `localhost` is refused.

The form's address is public by design: it only lets people send to you, and it keeps your email address off the page. It is not a password. The free plan accepts 50 requests a month.

**Spam protection:** a hidden field that only automatic form fillers complete, Formspree's filter, its limit on how fast requests can arrive, and the domain restriction.

Another service works too if it accepts a JSON `POST` and answers with a 2xx status only once it has the request.

## Add a project

1. Save a screenshot as WebP, 1600 x 1200 pixels, in `src/assets/projects/`.
2. Add an entry to the list in `src/data/projects.ts`. The file explains every field and has an example.

Each project becomes an open spread: the screenshot fills one page, the text the other, and the sides alternate. The "Our next chapter is being built." page disappears with the first entry. Texts can be one string for all languages, or one per language. `url` and `details` are optional.

## Change text and services

- All text: `src/i18n/en.ts`, `pt-BR.ts` and `fr-CA.ts`. The type check fails if a language is missing a line.
- Services and their icons: the list in `src/sections/Expertise.tsx`, with the text in the three language files.
- Process steps and studio values: `process` and `studio` in the three language files.
- Colours and spacing: `src/styles/index.css`. The reasons are in `DESIGN.md`.
- Link preview picture and phone icon: `node scripts/social-image.mjs` redraws both from the wordmark and the hero picture.

## Publish

1. Create a repository on GitHub and push this folder to its `main` branch. On a free account the repository has to be public for GitHub Pages.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Open **Settings > Secrets and variables > Actions > Variables** and add `VITE_FORM_ENDPOINT`, and `VITE_CONTACT_EMAIL` if the address should be shown.
4. Open **Actions > Deploy to GitHub Pages > Run workflow**. Later, every push to `main` publishes by itself.

If the first push ran before step 2, that run fails; step 4 replaces it. Variables only take effect in the next run.

**Custom domain:** enter it under **Settings > Pages > Custom domain**, follow GitHub's DNS instructions, then run the workflow once more so the link previews use the new address. No file in the project has to change, because all paths are relative. Update the domain in Formspree as well.

## Structure

```text
src/
  sections/    Hero, Expertise, Work, ProjectSpread, Process, Studio, Contact
  ui/          Header, Footer, language selector, wordmark, icons
  assets/      Font, the two pictures, project screenshots
  i18n/        The three languages
  data/        The project list
  config/      Contact settings
  styles/      One stylesheet
public/        Favicon, link preview picture, licences
scripts/       Checks (qa) and the link preview picture
```

More: [TESTING.md](TESTING.md), [DESIGN.md](DESIGN.md), [CREDITS.md](CREDITS.md).
