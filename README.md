# NexPage

The NexPage portfolio website: one animated page in English (default), Portuguese (Brazil) and French (Canada). Built with React, TypeScript, Vite and Motion for React. It needs no server and is made for GitHub Pages.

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

The form does what its settings allow, and never says an enquiry was sent unless the form service confirmed it.

| Setting | What the form does |
| --- | --- |
| `VITE_FORM_ENDPOINT` | Sends the enquiry from the page through Formspree |
| Only `VITE_CONTACT_EMAIL` | Opens the visitor's email app with the enquiry written; the visitor presses send there |
| Neither | Says the form is not connected, and lets the visitor copy the text |

With `VITE_CONTACT_EMAIL`, the button beside the form shows the address and opens an email, and the address also stands in the footer. Without it, the button leads into the form.

### Connect Formspree

1. Create an account at <https://formspree.io/register> with the address that should receive the enquiries, and confirm it from the email they send.
2. Choose **+ New Form** and give it a name, such as "NexPage enquiries".
3. Copy the form's address. It looks like `https://formspree.io/f/your-form-id`.
4. In the form's settings, turn **reCAPTCHA off**. Its check page does not work with a form that sends without leaving the website. Formspree's own spam filter stays on.
5. On your computer, copy `.env.example` to `.env.local` and paste the address after `VITE_FORM_ENDPOINT=`. Restart `npm run dev`, send yourself an enquiry and check that it arrives.
6. On GitHub, add the same value as a repository variable (see "Publish").
7. Once the site is online, set **Restrict to Domain** in the Formspree project settings to your website's domain, for example `your-name.github.io`. After that, sending from `localhost` is refused.

The form's address is public by design: it only lets people send to you, and it keeps your email address off the page. It is not a password. The free plan accepts 50 enquiries a month.

**Spam protection:** a hidden field that only automatic form fillers complete, Formspree's filter, its limit on how fast enquiries can arrive, and the domain restriction.

Another service works too if it accepts a JSON `POST` and answers with a 2xx status only once it has the enquiry.

## Add a project

1. Save a screenshot as WebP, 1600 x 1000 pixels, in `src/assets/projects/`.
2. Add an entry to the list in `src/data/projects.ts`. The file explains every field and has an example.

"Projects coming soon." disappears with the first entry. One project uses the whole width; from the second on, there are two per row. Texts can be one string for all languages, or one per language. `url` is optional.

## Change text, services and animations

- All text: `src/i18n/en.ts`, `pt-BR.ts` and `fr-CA.ts`. The type check fails if a language is missing a line.
- To send someone straight to a language, add `?lang=pt-BR` or `?lang=fr-CA` to the website's address.
- Services: the list in `src/sections/Services.tsx`, their icons in `src/ui/Icon.tsx`, and their text in the three language files.
- Colours, spacing and hover effects: `src/styles/index.css`. The reasons are in `DESIGN.md`.
- Entrances: `src/ui/motion.tsx` holds the few movements that every section uses.
- The turning pages behind the hero: the `Book` in `src/sections/Hero.tsx`, moved by `@keyframes turn` in the stylesheet.
- Link preview picture and phone icon: `node scripts/social-image.mjs` redraws both.

## Publish

1. Create a repository on GitHub and push this folder to its `main` branch. On a free account the repository has to be public for GitHub Pages.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Open **Settings > Secrets and variables > Actions > Variables** and add `VITE_FORM_ENDPOINT`, and `VITE_CONTACT_EMAIL` if the address should be shown.
4. Open **Actions > Deploy to GitHub Pages > Run workflow**. Later, every push to `main` publishes by itself.

If the first push ran before step 2, that run fails; step 4 replaces it. Variables only take effect in the next run.

**Without the workflow:** set `VITE_SITE_URL` to the website's address, run `npm run build`, and push the contents of `dist/` with an empty `.nojekyll` file to a branch named `gh-pages`. Then choose that branch under **Settings > Pages**. Repeat the build and the push for every change.

**Custom domain:** enter it under **Settings > Pages > Custom domain**, follow GitHub's DNS instructions, then publish once more so the link previews use the new address. No file in the project has to change, because all paths are relative. Update the domain in Formspree as well.

## Structure

```text
src/
  sections/    Hero, About, Services, Projects, Contact
  ui/          Header, Footer, language selector, logo, icons, shared entrances
  assets/      Font, project screenshots
  i18n/        The three languages
  data/        The project list
  config/      Contact settings
  styles/      One stylesheet
public/        Favicon, phone icon, link preview picture, font licence
scripts/       Checks (qa) and the link preview picture
```

More: [TESTING.md](TESTING.md), [DESIGN.md](DESIGN.md), [CREDITS.md](CREDITS.md).
