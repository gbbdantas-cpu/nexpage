// Redraws public/og.jpg (the picture shown when the site is shared) and public/apple-touch-icon.png.
// node scripts/social-image.mjs      Uses the Edge already on this computer, or Chrome with QA_CHANNEL=chrome.
import { readFileSync } from 'node:fs'
import { launch, ROOT } from './qa/lib.mjs'
const font = readFileSync(`${ROOT}src/assets/fonts/SpecialGothic-latin.woff2`).toString('base64')
const brand = readFileSync(`${ROOT}src/ui/Brand.tsx`, 'utf8')
const mark = [...brand.matchAll(/'(M[^']+)'/g)].map((m) => `<path d="${m[1]}"/>`).join('')
const picture = readFileSync(`${ROOT}src/assets/images/hero.webp`).toString('base64')
const icon = readFileSync(`${ROOT}public/favicon.svg`, 'utf8')
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(`<style>
  @font-face { font-family: Gothic; src: url(data:font/woff2;base64,${font}); font-weight: 400 700; }
  body { margin: 0; height: 630px; background: #080808; color: #f5f5f5; font: 400 34px/1.25 Gothic; position: relative; }
  svg { position: absolute; left: 64px; top: 190px; width: 560px; fill: #f5f5f5 } p { position: absolute; left: 64px; bottom: 60px; margin: 0; width: 480px }
  img { position: absolute; right: 0; top: 0; width: 500px; height: 630px; object-fit: cover }
</style><svg viewBox="64 0 3672 890">${mark}</svg><p>Digital design<br>&amp; development</p><img src="data:image/webp;base64,${picture}">`)
await page.waitForFunction(() => document.images[0].complete)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: `${ROOT}public/og.jpg`, type: 'jpeg', quality: 86 })
await page.setViewportSize({ width: 180, height: 180 })
await page.setContent(`<style>body { margin: 0 } svg { display: block; width: 180px }</style>${icon}`)
await page.screenshot({ path: `${ROOT}public/apple-touch-icon.png` })
await browser.close()
