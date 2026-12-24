// Checks the production build in dist/ from a sub-folder, as on GitHub Pages: layout, stillness, navigation, languages, services, form.
// npm run build, then: node scripts/qa/site.mjs [layout,static,nav,mobile,lang,expertise,form,work,page]
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, OUT, report, ROOT, visit } from './lib.mjs'
import { serve } from './serve.mjs'

const only = process.argv[2]?.split(',')
const results = []
const { server, url } = await serve(join(ROOT, 'dist'), { base: '/nexpage/' })
const browser = await launch()
const LANGS = ['en', 'pt-BR', 'fr-CA']
const open = (o) => visit(browser, { url, ...o })

const groups = {
  async layout(ok) {
    for (const lang of LANGS) {
      const { ctx, page, problems } = await open({ query: `?lang=${lang}` })
      const bad = []
      for (const width of [320, 360, 390, 639, 640, 768, 899, 900, 1024, 1179, 1180, 1239, 1240, 1440, 1920]) {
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
          return out
        }, width))
      }
      ok(`nothing overflows from 320 to 1920 px (${lang})`, !bad.length, bad.slice(0, 4).join(' | '))
      ok(`no console problems (${lang})`, !problems.length, problems.join(' | '))
      await ctx.close()
    }
  },
  async static(ok) {
    const { ctx, page } = await open()
    const moving = () => page.evaluate(() => {
      const out = []
      for (const e of document.querySelectorAll('*')) for (const p of [null, '::before', '::after']) {
        const s = getComputedStyle(e, p)
        if (s.animationName !== 'none' || s.transitionDuration.split(',').some((d) => parseFloat(d) > 0)) out.push(`${e.tagName}.${e.className}${p ?? ''}`)
      }
      if (document.getAnimations().length) out.push('running animations')
      if (getComputedStyle(document.documentElement).scrollBehavior !== 'auto') out.push('smooth scrolling')
      return out
    })
    ok('no CSS transitions, animations or smooth scrolling', !(await moving()).length, (await moving()).join(' '))
    ok('no canvas or video', !(await page.locator('canvas, video').count()))
    const a = await page.screenshot(); await page.waitForTimeout(1200); const b = await page.screenshot()
    ok('the picture is identical a second later', a.equals(b))
    const box = () => page.evaluate(() => JSON.stringify([...document.querySelectorAll('.hero .button.white, .rows li:nth-child(2) > *')].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y + scrollY, r.width, r.height] })))
    const before = await box()
    await page.hover('.hero .button.white'); const one = await box()
    await page.hover('.rows li:nth-child(2)'); const after = await box()
    ok('buttons and rows do not move under the pointer', before === one && before === after)
    const code = readFileSync(join(ROOT, 'package.json'), 'utf8')
    ok('no 3D or animation libraries', !/three|gsap|lenis|postprocessing|motion/.test(code))
    await ctx.close()
  },
  async nav(ok) {
    const { ctx, page } = await open()
    for (const id of ['expertise', 'work', 'studio', 'contact', 'home']) {
      await page.click(`header nav a[href="#${id}"]`)
      await page.waitForTimeout(150)
      const s = await page.evaluate((x) => ({
        gap: Math.abs(document.getElementById(x).getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom),
        end: innerHeight + scrollY >= document.documentElement.scrollHeight - 2,
        now: document.querySelector('header nav [aria-current]')?.getAttribute('href'),
      }), id)
      ok(`${id}: lands below the header and is marked`, (s.gap <= 2 || s.end) && s.now === `#${id}`, JSON.stringify(s))
    }
    await page.evaluate(() => document.querySelector('#process').scrollIntoView()); await page.waitForTimeout(200)
    ok('no menu link is marked during the process section', !(await page.locator('header nav [aria-current]').count()))
    await page.goto(url); await page.click('.hero .button:not(.white)'); ok('Explore our services button', page.url().endsWith('#expertise'))
    await page.goto(url); await page.click('.hero .button.white'); ok('Start a project button', page.url().endsWith('#contact'))
    await page.goto(url); await page.click('header .start'); ok('header button', page.url().endsWith('#contact'))
    const wrong = []
    for (const id of ['home', 'expertise', 'work', 'studio', 'contact']) { await page.click(`footer a[href="#${id}"]`); if (!page.url().endsWith(`#${id}`)) wrong.push(id) }
    ok('footer links', !wrong.length, wrong.join())
    await page.goto(url); await page.keyboard.press('Tab')
    const skip = await page.evaluate(() => ({ c: document.activeElement.className, top: document.activeElement.getBoundingClientRect().top }))
    await page.keyboard.press('Enter')
    ok('skip link appears on first Tab and works', skip.c === 'skip' && skip.top >= 0 && (await page.evaluate(() => document.activeElement.id)) === 'content', JSON.stringify(skip))
    const seen = []
    await page.goto(url)
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab')
      const f = await page.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e), r = e.getBoundingClientRect(); return e === document.body ? null : { n: e.name || e.textContent.slice(0, 20), ring: parseFloat(s.outlineWidth) >= 2 && s.outlineStyle !== 'none', shown: r.width > 0 && r.top < innerHeight && r.bottom > 0 } })
      if (!f) break
      seen.push(f)
    }
    ok('every control is reachable by Tab with a visible focus ring', seen.length >= 26 && seen.every((f) => f.ring && f.shown) && !seen.some((f) => f.n === '_gotcha'), JSON.stringify([seen.length, seen.filter((f) => !f.ring || !f.shown)]))
    await page.goto(`${url}#contact`); await page.waitForTimeout(200)
    ok('a direct link opens at its section', await page.evaluate(() => scrollY > 1500))
    await ctx.close()
  },
  async mobile(ok) {
    const { ctx, page, problems } = await open({ width: 390, height: 844, mobile: true })
    const nav = page.locator('header nav'), toggle = page.locator('.toggle')
    ok('menu starts closed', !(await nav.isVisible()) && (await toggle.getAttribute('aria-expanded')) === 'false')
    await toggle.tap(); ok('opens', await nav.isVisible() && (await toggle.getAttribute('aria-expanded')) === 'true')
    await page.screenshot({ path: join(OUT, 'menu.png') })
    await nav.locator('a[href="#work"]').tap(); await page.waitForTimeout(150)
    ok('choosing a link goes there and closes it', !(await nav.isVisible()) && page.url().endsWith('#work'))
    await toggle.tap(); await page.keyboard.press('Escape')
    ok('Escape closes it and returns focus', !(await nav.isVisible()) && await page.evaluate(() => document.activeElement.className === 'toggle'))
    await toggle.tap(); await toggle.tap()
    ok('the button closes it again', !(await nav.isVisible()))
    await toggle.tap()
    const small = await page.evaluate(() => [...document.querySelectorAll('a, button, select, input:not([name=_gotcha]), textarea, summary')].map((e) => [e.textContent.slice(0, 20) || e.name, e.getBoundingClientRect()]).filter(([n, r]) => r.width && r.height < 43.5 && n !== 'Skip to content').map(([n, r]) => `${n} ${r.height}`))
    ok('touch targets are at least 44 px high', !small.length, small.join(' | '))
    ok('no console problems', !problems.length, problems.join(' | '))
    await ctx.close()
  },
  async lang(ok) {
    const { ctx, page } = await open()
    const now = () => page.evaluate(() => ({ lang: document.documentElement.lang, title: document.title, services: document.querySelector('#expertise h2').textContent, submit: document.querySelector('form [type=submit]').textContent, d: document.querySelector('meta[name=description]').content }))
    ok('English by default', (await now()).lang === 'en' && (await now()).services === 'Expertise')
    ok('three choices', (await page.locator('header .language button').evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')))).join() === 'EN, English,PT, Português,FR, Français')
    await page.click('header button[lang=pt-BR]'); let s = await now()
    ok('Portuguese changes text, title, description and page language', s.lang === 'pt-BR' && s.services === 'Serviços' && s.submit === 'Enviar mensagem' && /Desenvolvimento/.test(s.title) && /estúdio/.test(s.d), JSON.stringify(s))
    await page.reload(); ok('choice survives a reload', (await now()).lang === 'pt-BR')
    await page.click('header button[lang=fr-CA]'); s = await now()
    ok('French, marked as chosen', s.lang === 'fr-CA' && s.submit === 'Envoyer la demande' && (await page.getAttribute('header button[lang=fr-CA]', 'aria-pressed')) === 'true', JSON.stringify(s))
    await ctx.close()
  },
  async expertise(ok) {
    const { ctx, page } = await open()
    const ids = ['development', 'design', 'ecommerce', 'landing', 'hosting', 'solutions']
    ok('six rows, each with number, icon, title, text and link', await page.evaluate(() => [...document.querySelectorAll('.rows li')].filter((c, i) => c.querySelector('.number').textContent === `0${i + 1}` && c.querySelector('svg') && c.querySelector('h3') && c.querySelector('p') && c.querySelector('a')).length) === 6)
    const wrong = []
    for (let i = 0; i < 6; i++) {
      await page.locator('.rows a').nth(i).click()
      if ((await page.inputValue('#f-service')) !== ids[i] || !page.url().endsWith('#contact')) wrong.push(ids[i])
    }
    ok('each link opens the form with its service chosen', !wrong.length, wrong.join())
    await ctx.close()
  },
  async form(ok) {
    const { ctx, page } = await open({ permissions: ['clipboard-read', 'clipboard-write'] })
    const send = '#contact form [type=submit]', status = () => page.evaluate(() => { const e = document.querySelector('[role=status]'); return { kind: e.dataset.kind, text: e.innerText } })
    ok('button says Send enquiry', (await page.textContent(send)) === 'Send enquiry')
    ok('says up front that it is not connected', /not connected/.test(await page.textContent('.how')))
    await page.click(send)
    ok('empty form: four errors, focus on the first', (await page.locator('.error').count()) === 4 && await page.evaluate(() => document.activeElement.name === 'name' && document.activeElement.getAttribute('aria-describedby') === 'e-name'))
    await page.fill('#f-name', 'Ana & Co'); ok('an error clears once fixed', (await page.locator('.error').count()) === 3)
    await page.fill('#f-email', 'ana@'); await page.selectOption('#f-service', 'design'); await page.fill('#f-message', 'Line one\nLine two')
    await page.click(send)
    ok('invalid email is refused', (await page.locator('.error').count()) === 1 && await page.evaluate(() => document.activeElement.name === 'email'))
    await page.fill('#f-email', 'ana@example.com'); await page.click(send)
    const s = await status()
    ok('without an inbox it says the request was not sent', s.kind === 'unconnected' && /was not sent/.test(s.text), JSON.stringify(s))
    await page.click('.notice button')
    const clip = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, '')
    ok('the request can be copied whole', (await status()).kind === 'copied' && clip.includes('Name: Ana & Co') && clip.includes('Service: Web Design') && clip.includes('Line one\nLine two'), clip)
    await ctx.close()
  },
  async work(ok) {
    const { ctx, page } = await open()
    ok('empty state is shown', (await page.innerText('.statement')).replace(/\s+/g, ' ') === 'Our next chapter is being built. New projects will be available here soon.' && !(await page.locator('.project').count()))
    await ctx.close()
    // The card itself, with sample entries that exist only in this test
    const { createServer } = await import('vite')
    const vite = await createServer({
      root: ROOT, configFile: join(ROOT, 'vite.config.ts'), logLevel: 'error', cacheDir: join(OUT, 'vite'), server: { host: '127.0.0.1', port: 4199 },
      plugins: [{
        name: 'sample-projects', enforce: 'pre',
        load(id) {
          if (!id.replaceAll('\\', '/').endsWith('/src/data/projects.ts')) return
          const text = (x) => ({ en: x, 'pt-BR': `${x} PT`, 'fr-CA': `${x} FR` })
          const one = { id: 'sample', name: 'Sample website', category: text('Category'), description: text('A short description of the sample, long enough to wrap onto a second line.'), technologies: ['React', 'TypeScript', 'Vite'], image: './og.jpg', url: 'https://example.com', details: [text('First paragraph.'), text('Second paragraph.')] }
          return `export const projects = ${JSON.stringify([one, { ...one, id: 'second', name: 'Second sample', url: undefined, details: undefined }])}`
        },
      }],
    })
    await vite.listen()
    const v = await visit(browser, { url: 'http://127.0.0.1:4199/' })
    const p = v.page
    const card = p.locator('.project').first()
    ok('spread shows screenshot, name, category, description and technologies', await card.locator('img[alt="Screenshot of the Sample website website"], img[alt*="Sample website"]').count() === 1 && (await card.innerText()).match(/Sample website[\s\S]*Category[\s\S]*short description[\s\S]*React[\s\S]*Vite/))
    ok('details open and close', !(await card.getByText('First paragraph.').isVisible()) && (await card.locator('summary').click(), await card.getByText('Second paragraph.').isVisible()))
    ok('website link is safe and opens a new tab', (await card.locator('a').getAttribute('href')) === 'https://example.com' && (await card.locator('a').getAttribute('target')) === '_blank')
    ok('link and details are left out when not provided', !(await p.locator('.project').nth(1).locator('a, details').count()))
    ok('empty state is gone', !(await p.locator('.statement').count()))
    await p.locator('#work').screenshot({ path: join(OUT, 'projects.png') })
    await p.click('header button[lang=pt-BR]'); ok('project text follows the language', /Category PT/.test(await card.innerText()))
    await v.ctx.close(); await vite.close()
  },
  async page(ok) {
    const html = readFileSync(join(ROOT, 'dist/index.html'), 'utf8')
    ok('title, description and share tags', /<title>NexPage/.test(html) && /name="description" content=".{60,170}"/.test(html) && ['og:title', 'og:description', 'og:image', 'og:image:alt'].every((k) => html.includes(`"${k}"`)))
    ok('only relative asset paths, no localhost', !/(src|href)="\/(?!\/)/.test(html) && !/localhost|127\.0\.0\.1/.test(html))
    const { ctx, page } = await open()
    ok('every picture is loaded before it is scrolled to', await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)))
    const h = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].map((e) => +e.tagName[1]))
    ok('one main heading, no skipped levels', h.filter((x) => x === 1).length === 1 && h.every((x, i) => i === 0 || x - h[i - 1] <= 1), h.join())
    const kb = await page.evaluate(() => performance.getEntriesByType('resource').reduce((a, r) => a + r.decodedBodySize, 0) / 1024)
    ok(`first visit loads ${kb.toFixed(0)} KB before compression`, kb < 500)
    await ctx.close()
  },
}
await Promise.all(Object.entries(groups).filter(([k]) => !only || only.includes(k)).map(([group, run]) => {
  const ok = (name, pass, detail = '') => results.push({ group, name, pass: !!pass, detail: String(detail).slice(0, 700) })
  return run(ok).catch((e) => ok('finished', false, e.message))
}))
await browser.close()
server.close()
report(results)
