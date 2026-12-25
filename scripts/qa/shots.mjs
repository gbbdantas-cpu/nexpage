// Full-page pictures at several sizes. node scripts/qa/shots.mjs [--sizes=1440x900,390x844] [--lang=pt-BR] [--name=x] [--url=...] [--reduced]
import { join } from 'node:path'
import { launch, OUT, visit } from './lib.mjs'
const opt = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split(/=(.*)/s)))
const sizes = (opt.sizes ?? '1440x900,820x1180,390x844').split(',').map((s) => s.split('x').map(Number))
const browser = await launch()
await Promise.all(sizes.map(async ([width, height]) => {
  const { page, problems } = await visit(browser, { url: opt.url, width, height, mobile: width < 860, reduced: 'reduced' in opt, query: opt.lang ? `?lang=${opt.lang}` : '' })
  // Sections show themselves when they are scrolled to
  const end = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < end; y += height * 0.6) { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(120) }
  await page.waitForTimeout(1500)
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(300)
  const file = join(OUT, `${opt.name ?? 'page'}-${width}${opt.lang ? `-${opt.lang}` : ''}.png`)
  await page.screenshot({ path: file, fullPage: true })
  console.log(file, problems.join(' | ') || 'no console problems')
}))
await browser.close()
