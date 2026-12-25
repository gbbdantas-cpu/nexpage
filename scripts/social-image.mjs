// Redraws public/og.jpg (the picture shown when the site is shared) and public/apple-touch-icon.png.
// node scripts/social-image.mjs      Uses the Edge already on this computer, or Chrome with QA_CHANNEL=chrome.
import { readFileSync } from 'node:fs'
import { launch, ROOT } from './qa/lib.mjs'
const font = readFileSync(`${ROOT}src/assets/fonts/Manrope-latin.woff2`).toString('base64')
const icon = readFileSync(`${ROOT}public/favicon.svg`, 'utf8')
const mark = icon.match(/ d="([^"]+)"/)[1]
// The drawing of the About section: the positions of a page as it is turned
const HALF = 16
const lines = Array.from({ length: 2 * HALF + 1 }, (_, i) => {
  const turned = i / HALF, edge = i % HALF === 0
  return `<path d="${turned <= 1 ? `M0 0L${400 * turned} 400` : `M${400 * (turned - 1)} 0L400 400`}" stroke-opacity="${edge ? 1 : 0.16 + 0.36 * (1 - Math.abs(turned - 1))}" stroke-width="${edge ? 2 : 1.2}"/>`
}).join('')
const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(`<style>
  @font-face { font-family: Manrope; src: url(data:font/woff2;base64,${font}); font-weight: 200 800; }
  body { margin: 0; height: 630px; background: #080808; color: #fff; font-family: Manrope; position: relative; }
  .logo { position: absolute; left: 72px; top: 72px; display: flex; align-items: center; gap: 15px; font-size: 32px; font-weight: 600; letter-spacing: -0.025em; }
  p { position: absolute; left: 68px; bottom: 60px; margin: 0; font-size: 92px; line-height: 1.08; font-weight: 500; letter-spacing: -0.04em; }
  .n { position: absolute; right: 72px; top: 105px; }
</style><div class="logo"><svg viewBox="2 2 20 20" width="36" fill="#fff"><path d="${mark}"/></svg>NexPage</div><p>We design.<br>We develop.</p>
<svg class="n" viewBox="-1 -1 402 402" width="420" stroke="#fff" fill="none">${lines}</svg>`)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: `${ROOT}public/og.jpg`, type: 'jpeg', quality: 88 })
await page.setViewportSize({ width: 180, height: 180 })
await page.setContent(`<style>body { margin: 0; background: #080808 } svg { display: block; width: 180px }</style>${icon}`)
await page.screenshot({ path: `${ROOT}public/apple-touch-icon.png` })
await browser.close()
