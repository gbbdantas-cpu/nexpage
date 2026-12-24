// Full-page pictures at several sizes. node scripts/qa/shots.mjs [--sizes=1440x900,390x844] [--lang=pt-BR] [--name=x] [--url=...]
import { join } from 'node:path'
import { launch, OUT, visit } from './lib.mjs'
const opt = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split(/=(.*)/s)))
const sizes = (opt.sizes ?? '1440x900,820x1180,390x844').split(',').map((s) => s.split('x').map(Number))
const browser = await launch()
await Promise.all(sizes.map(async ([width, height]) => {
  const { page, problems } = await visit(browser, { url: opt.url, width, height, mobile: width < 860, query: opt.lang ? `?lang=${opt.lang}` : '' })
  // Pictures further down load when they come near
  for (let y = 0; y < 14000; y += 700) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(25) }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForLoadState('networkidle')
  const file = join(OUT, `${opt.name ?? 'page'}-${width}${opt.lang ? `-${opt.lang}` : ''}.png`)
  await page.screenshot({ path: file, fullPage: true })
  console.log(file, problems.join(' | ') || 'no console problems')
}))
await browser.close()
