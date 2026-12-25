import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = fileURLToPath(new URL('../../', import.meta.url))
export const OUT = join(dirname(fileURLToPath(import.meta.url)), '.out')
mkdirSync(OUT, { recursive: true })

/** The Edge (or Chrome, with QA_CHANNEL=chrome) already on this computer. */
export const launch = () => chromium.launch({ channel: process.env.QA_CHANNEL ?? 'msedge', headless: true })

/** Opens the site in a fresh visitor profile and collects everything the console or network complains about. */
export async function visit(browser, { url = process.env.QA_URL ?? 'http://localhost:4173/', width = 1440, height = 900, mobile = false, reduced = false, query = '', permissions = [] } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1, reducedMotion: reduced ? 'reduce' : 'no-preference', permissions })
  const page = await ctx.newPage()
  const problems = []
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`[${m.type()}] ${m.text().slice(0, 400)}`))
  page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`))
  page.on('requestfailed', (r) => problems.push(`[requestfailed] ${r.url()}`))
  page.on('response', (r) => r.status() >= 400 && problems.push(`[http ${r.status()}] ${r.url()}`))
  await page.goto(url + query, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  return { ctx, page, problems }
}

export function report(results) {
  for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.group.padEnd(10)} ${r.name}${r.pass ? '' : `   ${r.detail}`}`)
  console.log(`${results.filter((r) => r.pass).length}/${results.length} passed`)
  process.exitCode = results.every((r) => r.pass) ? 0 : 1
}
