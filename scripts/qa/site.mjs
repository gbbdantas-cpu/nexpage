// Checks the production build in dist/ from a sub-folder, as on GitHub Pages: layout, motion, navigation, languages, services, projects, form.
// npm run build, then: node scripts/qa/site.mjs [layout,motion,calm,nav,mobile,lang,services,projects,form,page]
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, OUT, report, ROOT, visit } from './lib.mjs'
import { serve } from './serve.mjs'

const only = process.argv[2]?.split(',')
const results = []
const { server, url } = await serve(join(ROOT, 'dist'), { base: '/nexpage/' })
const browser = await launch()
const LANGS = ['en', 'pt-BR', 'fr-CA']
const SECTIONS = ['home', 'about', 'services', 'projects', 'contact']
const open = (o) => visit(browser, { url, ...o })
const jump = (page, y) => page.evaluate((v) => (typeof v === 'number' ? scrollTo({ top: v, behavior: 'instant' }) : document.getElementById(v).scrollIntoView({ behavior: 'instant' })), y)
/** Waits until the page has stood still for 12 frames. */
const settled = (page) => page.evaluate(() => new Promise((done) => {
  let y = scrollY, still = 0
  const look = () => { still = scrollY === y ? still + 1 : 0; y = scrollY; still > 12 ? done() : requestAnimationFrame(look) }
  requestAnimationFrame(look)
}))
/** Presses something and counts the positions the page passes on its way: one for a jump, many for a glide. */
const steps = async (page, selector) => {
  await page.evaluate(() => { window.__steps = 0; window.__count ??= addEventListener('scroll', () => window.__steps++) ?? true })
  await page.click(selector); await settled(page)
  return page.evaluate(() => window.__steps)
}
/** Text on the screen that is see-through or still behind the edge it comes up from. */
const unseen = (page) => page.evaluate(() => [...document.querySelectorAll('main :is(h1, h2, h3, p, a, label, .card, .word > span, .form)')].filter((e) => {
  const r = e.getBoundingClientRect()
  if (!r.width || r.bottom < 80 || r.top > innerHeight * 0.86 || e.closest('.trap')) return false
  for (let x = e; x.tagName !== 'MAIN'; x = x.parentElement) if (+getComputedStyle(x).opacity < 0.99) return true
  return e.matches('.word > span') && new DOMMatrix(getComputedStyle(e).transform).f > 1
}).map((e) => `${e.tagName} "${e.textContent.slice(0, 20)}"`))

const groups = {
  async layout(ok) {
    await Promise.all(LANGS.map(async (lang) => {
      const { ctx, page, problems } = await open({ query: `?lang=${lang}`, reduced: true })
      const bad = []
      for (const [width, height] of [[844, 390], [667, 375]]) {
        await page.setViewportSize({ width, height })
        const end = await page.evaluate(() => document.querySelector('.actions').getBoundingClientRect().bottom)
        if (end > height) bad.push(`${width} x ${height}: the buttons end at ${Math.round(end)}`)
      }
      for (const width of [320, 360, 390, 559, 560, 639, 640, 768, 859, 860, 1024, 1039, 1040, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 800 })
        bad.push(...await page.evaluate((w) => {
          const out = []
          if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push(`${w}: page is ${document.documentElement.scrollWidth} wide`)
          for (const e of document.querySelectorAll('body *')) {
            const r = e.getBoundingClientRect()
            if (!r.width || e.closest('.sr-only, .skip, svg, option') || e.matches('svg')) continue
            if (r.right > innerWidth + 0.5 || r.left < -0.5) out.push(`${w}: ${e.tagName}.${e.className} leaves the screen`)
            if (/^(A|BUTTON|H1|H2|H3|P)$/.test(e.tagName) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(`${w}: text overflows in ${e.tagName} "${e.textContent.slice(0, 24)}"`)
          }
          const size = parseFloat(getComputedStyle(document.querySelector('h1')).fontSize)
          for (const s of document.querySelectorAll('.sentence')) if (s.getBoundingClientRect().height > size * 1.6) out.push(`${w}: a sentence of the title breaks`)
          const free = Math.min(...[...document.querySelectorAll('.book path')].map((e) => e.getBoundingClientRect().top)) - document.querySelector('.actions').getBoundingClientRect().bottom
          if (free < 16) out.push(`${w}: only ${Math.round(free)} px between the buttons and the book`)
          const starts = [...document.querySelectorAll('.card')].map((c) => [c.getBoundingClientRect().top, c.querySelector('p').getBoundingClientRect().top])
          if (starts.some(([a, b]) => starts.some(([c, d]) => a === c && Math.abs(b - d) > 1))) out.push(`${w}: card texts start at different heights`)
          return out
        }, width))
      }
      ok(`nothing overflows, breaks or overlaps from 320 to 1920 px (${lang})`, !bad.length, bad.slice(0, 4).join(' | '))
      ok(`no console problems (${lang})`, !problems.length, problems.join(' | '))
      await ctx.close()
    }))
  },
  async motion(ok) {
    const { ctx, page } = await open()
    const names = await page.evaluate(() => document.getAnimations().map((a) => a.animationName).filter(Boolean))
    ok('the pages of the book are being turned', names.filter((n) => n === 'turn').length === 3, names.join())
    await page.waitForTimeout(1500)
    ok('the hero is complete within two seconds', !(await unseen(page)).length, (await unseen(page)).join(' | '))
    // Motion writes 0.001 where the code says 0
    const before = await page.evaluate(() => [...document.querySelectorAll('.card')].map((e) => +getComputedStyle(e).opacity))
    ok('service cards wait until they are seen', before.length === 4 && before.every((o) => o < 0.01), before.join())
    await page.evaluate(() => {
      window.__in = []
      const cards = [...document.querySelectorAll('.card')]
      const look = (now) => { cards.forEach((c, i) => { if (!window.__in[i] && +getComputedStyle(c).opacity > 0.1) window.__in[i] = now }); requestAnimationFrame(look) }
      requestAnimationFrame(look)
    })
    await jump(page, 'services'); await page.waitForTimeout(1300)
    const start = await page.evaluate(() => window.__in), steps = start.slice(1).map((t, i) => Math.round(t - start[i]))
    ok('cards appear one after the other', steps.length === 3 && steps.every((s) => s > 40 && s < 160), steps.join())
    ok('the book rests while it is off screen', await page.evaluate(() => document.getAnimations().filter((a) => a.animationName === 'turn').every((a) => a.playState === 'paused')))
    const missed = []
    for (const id of SECTIONS) { await jump(page, id); await page.waitForTimeout(1100); missed.push(...await unseen(page)) }
    ok('every section ends fully visible', !missed.length, missed.join(' | '))
    const long = await page.evaluate(() => {
      const out = [], ms = (v) => v.split(',').map((x) => parseFloat(x) * (/ms/.test(x) ? 1 : 1000))
      for (const e of document.querySelectorAll('*')) for (const p of [null, '::before', '::after']) {
        const s = getComputedStyle(e, p)
        if (ms(s.transitionDuration).some((d) => d > 600)) out.push(`${e.className} ${s.transitionDuration}`)
        if (s.animationName !== 'none' && s.animationIterationCount !== 'infinite' && ms(s.animationDuration).some((d) => d > 600)) out.push(`${e.className} ${s.animationDuration}`)
      }
      return out
    })
    ok('no single movement takes longer than 600 ms', !long.length, long.join(' | '))
    // Under the pointer
    await jump(page, 'services'); await page.waitForTimeout(300)
    const card = page.locator('.card').first(), box = await card.boundingBox()
    await card.hover(); await page.waitForTimeout(500)
    const after = await card.boundingBox()
    ok('a card folds its corner and does not move', box.x === after.x && box.y === after.y && await card.evaluate((c) => new DOMMatrix(getComputedStyle(c.querySelector('.fold')).transform).a === 1))
    const line = (q, i = 0) => page.locator(q).nth(i).evaluate((e) => new DOMMatrix(getComputedStyle(e, '::after').transform).a)
    await jump(page, 0); await page.waitForTimeout(500)
    const about = 'header .nav a[href="#about"] .line', rest = await line(about)
    await page.hover('header .nav a[href="#about"]'); await page.waitForTimeout(450)
    ok('a menu link draws its underline', rest === 0 && (await line(about)) === 1)
    await page.hover('.actions .button'); await page.waitForTimeout(500)
    ok('a button turns over', await page.locator('.actions .button').first().evaluate((e) => new DOMMatrix(getComputedStyle(e, '::before').transform).a === 1 && getComputedStyle(e).color === 'rgb(8, 8, 8)'))
    ok('no canvas, video or WebGL', !(await page.locator('canvas, video').count()))
    ok('no 3D, particle or scroll libraries', !/three|gsap|lenis|postprocessing|particles/.test(readFileSync(join(ROOT, 'package.json'), 'utf8')))
    await ctx.close()
  },
  async calm(ok) {
    const { ctx, page, problems } = await open({ reduced: true })
    await page.waitForTimeout(900)
    const a = await page.screenshot(); await page.waitForTimeout(700); const b = await page.screenshot()
    ok('reduced motion: the first screen stands still', a.equals(b))
    const jumps = await steps(page, 'header .nav a[href="#services"]')
    ok('reduced motion: links jump without gliding', jumps >= 1 && jumps <= 2 && await page.evaluate(() => scrollY > 500), jumps)
    ok('reduced motion: cards fade in where they are', (await page.evaluate(() => [...document.querySelectorAll('.card')].every((e) => getComputedStyle(e).transform === 'none'))))
    const missed = []
    for (const id of SECTIONS) { await jump(page, id); await page.waitForTimeout(800); missed.push(...await unseen(page)) }
    ok('reduced motion: everything is visible', !missed.length && !problems.length, [...missed, ...problems].join(' | '))
    await ctx.close()
  },
  async nav(ok) {
    const { ctx, page } = await open()
    for (const id of ['about', 'services', 'projects', 'home']) {
      const glide = await steps(page, `header .nav a[href="#${id}"]`)
      const s = await page.evaluate((x) => ({
        gap: Math.abs(document.getElementById(x).getBoundingClientRect().top - (x === 'home' ? document.querySelector('header').offsetHeight : parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))),
        now: document.querySelector('header .nav [aria-current]')?.getAttribute('href'),
      }), id)
      ok(`${id}: glides to its place below the header and is marked`, s.gap <= 2 && s.now === `#${id}` && glide > 5, JSON.stringify({ ...s, glide }))
    }
    for (const [name, q, id] of [['View Projects', '.actions .button:not(.solid)', 'projects'], ['Get in Touch', '.actions .button.solid', 'contact'], ['header Contact', 'header .button', 'contact']]) {
      await jump(page, 0); await page.click(q); await settled(page)
      ok(`${name} button`, page.url().endsWith(`#${id}`) && await page.evaluate((x) => { const r = document.getElementById(x).getBoundingClientRect(); return r.top < innerHeight / 2 && r.bottom > innerHeight / 2 }, id))
    }
    ok('no menu link is marked at Contact', !(await page.locator('header .nav [aria-current]').count()))
    const wrong = []
    for (const id of SECTIONS) { await page.click(`footer nav a[href="#${id}"]`); await settled(page); if (!page.url().endsWith(`#${id}`)) wrong.push(id) }
    ok('footer links', !wrong.length, wrong.join())
    await jump(page, 'contact'); await page.click('header .home'); await settled(page); ok('the logo leads home', await page.evaluate(() => scrollY < 5))
    await page.goto(`${url}?lang=en`); await page.keyboard.press('Tab')
    const skip = await page.evaluate(() => ({ c: document.activeElement.className, top: document.activeElement.getBoundingClientRect().top }))
    await page.keyboard.press('Enter')
    ok('skip link appears on first Tab and works', skip.c === 'skip' && skip.top >= 0 && (await page.evaluate(() => document.activeElement.id)) === 'content', JSON.stringify(skip))
    await page.goto(url); await page.waitForTimeout(300)
    const seen = []
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab'); await settled(page)
      const f = await page.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e), r = e.getBoundingClientRect(); return e === document.body ? null : { n: e.name || e.textContent.trim().slice(0, 20), ring: parseFloat(s.outlineWidth) >= 2 && s.outlineStyle !== 'none', shown: r.width > 0 && r.top < innerHeight && r.bottom > 0 } })
      if (!f) break
      seen.push(f)
    }
    ok('every control is reachable by Tab with a visible focus ring', seen.length >= 23 && seen.every((f) => f.ring && f.shown) && !seen.some((f) => f.n === '_gotcha'), JSON.stringify([seen.length, seen.filter((f) => !f.ring || !f.shown)]))
    const direct = await open({ query: '#services' }), top = await direct.page.evaluate(() => document.getElementById('services').getBoundingClientRect().top)
    await direct.page.waitForTimeout(1200)
    ok('a direct link opens at its section, visible', Math.abs(top - 68) <= 2 && !(await unseen(direct.page)).length, `${top} ${(await unseen(direct.page)).join()}`)
    await jump(direct.page, 2300); await direct.page.waitForTimeout(300); await direct.page.reload({ waitUntil: 'networkidle' }); await settled(direct.page)
    const back = await direct.page.evaluate(() => scrollY)
    ok('a reload keeps the reading position', Math.abs(back - 2300) <= 60, back)
    await direct.ctx.close(); await ctx.close()
  },
  async mobile(ok) {
    const { ctx, page, problems } = await open({ width: 390, height: 844, mobile: true })
    const menu = page.locator('#menu'), toggle = page.locator('.toggle')
    const gone = () => menu.waitFor({ state: 'detached', timeout: 1500 }).then(() => true, () => false)
    ok('menu starts closed', !(await menu.count()) && (await toggle.getAttribute('aria-expanded')) === 'false')
    await toggle.tap(); await page.waitForTimeout(700)
    ok('opens with all five links', (await menu.locator('a').count()) === 5 && (await toggle.getAttribute('aria-expanded')) === 'true' && await menu.locator('li').last().evaluate((e) => +getComputedStyle(e).opacity > 0.98))
    await page.screenshot({ path: join(OUT, 'menu.png') })
    const small = await page.evaluate(() => [...document.querySelectorAll('a, button, select, input:not([name=_gotcha]), textarea')].map((e) => [e.textContent.slice(0, 20) || e.name, e.getBoundingClientRect()]).filter(([n, r]) => r.width && r.height < 43.5 && n !== 'Skip to content').map(([n, r]) => `${n} ${r.height}`))
    ok('touch targets are at least 44 px high', !small.length, small.join(' | '))
    await menu.locator('a[href="#projects"]').tap()
    ok('choosing a link closes it', await gone()); await settled(page)
    ok('and goes there', page.url().endsWith('#projects') && await page.evaluate(() => Math.abs(document.getElementById('projects').getBoundingClientRect().top - 60) <= 2))
    await toggle.tap(); await page.waitForTimeout(300); await page.keyboard.press('Escape')
    ok('Escape closes it and returns focus', await gone() && await page.evaluate(() => document.activeElement.className === 'toggle'))
    await toggle.tap(); await page.waitForTimeout(300); await toggle.tap(); ok('the button closes it again', await gone())
    await toggle.tap(); await page.waitForTimeout(500); await page.touchscreen.tap(200, 780); ok('a tap beside it closes it', await gone())
    await toggle.tap(); await toggle.tap(); await toggle.tap(); await page.waitForTimeout(700)
    ok('quick taps leave one open menu', (await menu.count()) === 1 && (await toggle.getAttribute('aria-expanded')) === 'true')
    await page.setViewportSize({ width: 1000, height: 800 }); ok('it closes when the screen becomes wide', await gone())
    ok('no console problems', !problems.length, problems.join(' | '))
    await ctx.close()
  },
  async lang(ok) {
    const { ctx, page } = await open()
    const now = () => page.evaluate(() => ({ lang: document.documentElement.lang, title: document.title, h1: document.querySelector('h1').textContent, services: document.querySelector('#services h2').textContent, submit: document.querySelector('form [type=submit]').textContent, d: document.querySelector('meta[name=description]').content }))
    ok('English by default', (await now()).lang === 'en' && (await now()).h1 === 'We design. We develop.')
    ok('three choices', (await page.locator('header .language button').evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')))).join() === 'EN, English,PT, Português,FR, Français')
    await page.click('header button[lang=pt-BR]'); let s = await now()
    ok('Portuguese changes text, title, description and page language', s.lang === 'pt-BR' && s.h1 === 'Projetamos. Desenvolvemos.' && s.services === 'Serviços' && s.submit === 'Enviar mensagem' && /Estúdio/.test(s.title) && /estúdio/.test(s.d), JSON.stringify(s))
    await page.reload(); ok('choice survives a reload', (await now()).lang === 'pt-BR')
    await page.click('header button[lang=fr-CA]'); s = await now()
    ok('French, marked as chosen', s.lang === 'fr-CA' && s.h1 === 'Nous concevons. Nous développons.' && s.submit === 'Envoyer la demande' && (await page.getAttribute('header button[lang=fr-CA]', 'aria-pressed')) === 'true', JSON.stringify(s))
    const missed = []
    for (const id of SECTIONS) { await jump(page, id); await page.waitForTimeout(500); for (const l of LANGS) { await page.click(`header button[lang=${l}]`); await page.waitForTimeout(850); missed.push(...(await unseen(page)).map((x) => `${id} ${l} ${x}`)) } }
    ok('changing it anywhere on the page hides nothing', !missed.length, missed.join(' | '))
    const english = await page.evaluate(() => document.querySelector('main').innerText)
    const link = await open({ query: '?lang=pt-BR#about' })
    await link.page.click('header button[lang=fr-CA]'); await link.page.reload({ waitUntil: 'networkidle' })
    ok('a link to one language does not undo a later choice', await link.page.evaluate(() => document.documentElement.lang === 'fr-CA' && location.search + location.hash === '?lang=fr-CA#about'), link.page.url())
    // Only in builds that know their own address (VITE_SITE_URL)
    const own = await link.page.evaluate(() => [document.querySelector('link[rel=canonical]')?.href, document.querySelectorAll('link[hreflang]').length])
    ok('search engines get an address per language', !own[0] || (own[0].endsWith('?lang=fr-CA') && own[1] === 4), own.join())
    await link.ctx.close()
    await page.click('header button[lang=pt-BR]')
    const same = (await page.evaluate(() => document.querySelector('main').innerText)).split('\n').filter((x) => x.trim() && english.split('\n').includes(x))
    ok('nothing is left in English', same.every((x) => ['Web Design', 'E-commerce'].includes(x)), same.join(' | '))
    await ctx.close()
  },
  async services(ok) {
    const { ctx, page } = await open()
    ok('four cards, each with icon, title and text', (await page.evaluate(() => [...document.querySelectorAll('.card')].filter((c) => c.querySelector('svg.icon') && c.querySelector('h3') && c.querySelector('p')).map((c) => c.querySelector('h3').textContent).join())) === 'Web Design,Web Development,E-commerce,Hosting & Maintenance')
    ok('the form offers the same services', (await page.locator('#f-service option').allTextContents()).join() === 'Choose a service,Web Design,Web Development,E-commerce,Hosting & Maintenance,Something else')
    await ctx.close()
  },
  async projects(ok) {
    const { ctx, page } = await open()
    ok('empty state is shown', /^Projects coming soon\.\s+New websites/.test(await page.innerText('.blank')) && !(await page.locator('.project').count()))
    await ctx.close()
    // The gallery itself, with sample entries that exist only in this test
    const { createServer } = await import('vite')
    const sample = async (count, port) => {
      const vite = await createServer({
        root: ROOT, configFile: join(ROOT, 'vite.config.ts'), logLevel: 'error', cacheDir: join(OUT, `vite${count}`), server: { host: '127.0.0.1', port },
        plugins: [{
          name: 'sample-projects', enforce: 'pre',
          load(id) {
            if (!id.replaceAll('\\', '/').endsWith('/src/data/projects.ts')) return
            const text = (x) => ({ en: x, 'pt-BR': `${x} PT`, 'fr-CA': `${x} FR` })
            const one = { id: 'sample', name: 'Sample website', category: text('Category'), description: text('A short description of the sample, long enough to wrap onto a second line.'), technologies: ['React', 'TypeScript', 'Vite'], image: './og.jpg', url: 'https://example.com' }
            return `export const projects = ${JSON.stringify([one, { ...one, id: 'second', name: 'Second sample', url: undefined }, { ...one, id: 'third', name: 'Third sample' }].slice(0, count))}`
          },
        }],
      })
      await vite.listen()
      const v = await visit(browser, { url: `http://127.0.0.1:${port}/` })
      await jump(v.page, 'projects'); await v.page.waitForTimeout(1500)
      await v.page.locator('#projects').screenshot({ path: join(OUT, `projects-${count}.png`) })
      return { ...v, vite }
    }
    const [many, single] = await Promise.all([sample(3, 4199), sample(1, 4198)])
    const p = many.page, card = p.locator('.project').first()
    ok('a card shows screenshot, name, category, description and technologies', await card.locator('img[alt="Screenshot of the Sample website website"]').count() === 1 && /Sample website[\s\S]*Category[\s\S]*short description[\s\S]*React, TypeScript, Vite/.test(await card.innerText()))
    ok('website link is safe and opens a new tab', (await card.locator('a').getAttribute('href')) === 'https://example.com' && (await card.locator('a').getAttribute('target')) === '_blank')
    ok('the link is left out when there is no address', !(await p.locator('.project').nth(1).locator('a').count()))
    ok('the empty state is gone', !(await p.locator('.pile').count()))
    const at = await p.locator('.project').evaluateAll((e) => e.map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)] }))
    ok('two projects per row', at[0][1] === at[1][1] && at[0][0] < at[1][0] && at[2][0] === at[0][0] && at[2][1] > at[0][1], JSON.stringify(at))
    await p.click('header button[lang=pt-BR]'); ok('project text follows the language', /Category PT/.test(await card.innerText()))
    ok('a single project uses the whole width', await single.page.evaluate(() => { const g = document.querySelector('.gallery').clientWidth; return document.querySelector('.project').clientWidth === g }))
    ok('no console problems', !many.problems.length && !single.problems.length, [...many.problems, ...single.problems].join(' | '))
    for (const v of [many, single]) { await v.ctx.close(); await v.vite.close() }
  },
  async form(ok) {
    const { ctx, page } = await open({ permissions: ['clipboard-read', 'clipboard-write'] })
    const send = '#contact form [type=submit]', status = () => page.evaluate(() => { const e = document.querySelector('[role=status]'); return { kind: e.dataset.kind, text: e.innerText } })
    await jump(page, 'contact'); await page.waitForTimeout(800)
    ok('button says Send enquiry', (await page.textContent(send)) === 'Send enquiry')
    ok('says up front that it is not connected', /not connected/.test(await page.textContent('.how')))
    await page.click('.contact-text .button'); ok('the contact button leads into the form', await page.evaluate(() => document.activeElement.name === 'name'))
    await page.click(send)
    ok('empty form: four errors, focus on the first', (await page.locator('.error').count()) === 4 && await page.evaluate(() => document.activeElement.name === 'name' && document.activeElement.getAttribute('aria-describedby') === 'e-name'))
    await page.fill('#f-name', 'Ana & Co'); ok('an error clears once fixed', (await page.locator('.error').count()) === 3)
    await page.fill('#f-email', 'ana@'); await page.selectOption('#f-service', 'design'); await page.fill('#f-message', 'Line one\nLine two')
    await page.click(send)
    ok('invalid email is refused', (await page.locator('.error').count()) === 1 && await page.evaluate(() => document.activeElement.name === 'email'))
    await page.fill('#f-email', 'ana@example.com'); await page.click(send)
    const s = await status()
    ok('without an inbox it says the enquiry was not sent', s.kind === 'unconnected' && /was not sent/.test(s.text), JSON.stringify(s))
    await page.click('.notice button'); await page.waitForTimeout(100)
    const clip = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, '')
    ok('the enquiry can be copied whole', (await status()).kind === 'copied' && clip.includes('Name: Ana & Co') && clip.includes('Service: Web Design') && clip.includes('Line one\nLine two'), clip)
    await page.click('header button[lang=fr-CA]')
    ok('changing the language keeps what was written', (await page.inputValue('#f-name')) === 'Ana & Co' && (await page.inputValue('#f-service')) === 'design' && (await page.inputValue('#f-message')).startsWith('Line one'))
    await ctx.close()
  },
  async page(ok) {
    const html = readFileSync(join(ROOT, 'dist/index.html'), 'utf8')
    ok('title, description and share tags', /<title>NexPage/.test(html) && /name="description" content=".{60,170}"/.test(html) && ['og:title', 'og:description', 'og:image', 'og:image:alt'].every((k) => html.includes(`"${k}"`)))
    ok('only relative asset paths, no localhost', !/(src|href)="\/(?!\/)/.test(html) && !/localhost|127\.0\.0\.1/.test(html))
    const { ctx, page } = await open()
    const h = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].map((e) => +e.tagName[1]))
    const names = await page.evaluate(() => [...document.querySelectorAll('h1,h2')].map((e) => [e.getAttribute('aria-label'), e.textContent]))
    ok('titles are read as one sentence', names.length === 5 && names.every(([a, b]) => a === b), JSON.stringify(names))
    ok('one main heading, no skipped levels', h.filter((x) => x === 1).length === 1 && h.every((x, i) => i === 0 || x - h[i - 1] <= 1), h.join())
    const kb = await page.evaluate(() => performance.getEntriesByType('resource').reduce((a, r) => a + r.encodedBodySize, 0) / 1024)
    ok(`first visit downloads ${kb.toFixed(0)} KB`, kb < 200)
    ok('footer: copyright and links', /Copyright © 2026 NexPage/.test(await page.innerText('footer')) && (await page.locator('footer nav a').count()) === 5)
    await ctx.close()
  },
}
await Promise.all(Object.entries(groups).filter(([k]) => !only || only.includes(k)).map(([group, run]) => {
  const ok = (name, pass, detail = '') => results.push({ group, name, pass: !!pass, detail: String(detail).slice(0, 700) })
  return run(ok).catch((e) => ok('finished', false, e.message))
}))
await browser.close()
server.close()
report(results.sort((a, b) => Object.keys(groups).indexOf(a.group) - Object.keys(groups).indexOf(b.group)))
