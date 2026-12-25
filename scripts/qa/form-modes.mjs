// Builds the site with a form service and with an email address, and checks what the form really does in each case.
// node scripts/qa/form-modes.mjs      Both are placeholders and the replies are staged: nothing leaves this computer.
import { execFile } from 'node:child_process'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { launch, OUT, report, ROOT, visit } from './lib.mjs'
import { serve } from './serve.mjs'

const run = promisify(execFile)
const ENDPOINT = 'https://formspree.io/f/placeholder'
const MAIL = 'studio@example.com'
const results = []
const checks = (group) => (name, pass, detail = '') => results.push({ group, name, pass: !!pass, detail: String(detail).slice(0, 700) })

// One build at a time: two at once occasionally trip over each other on Windows
let queue = Promise.resolve()
async function build(name, env) {
  const dir = join(OUT, `dist-${name}`)
  const mine = queue.then(() => run(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', dir, '--emptyOutDir', '--logLevel', 'error'], { cwd: ROOT, env: { ...process.env, ...env } }))
  queue = mine.catch(() => {})
  await mine
  return serve(dir)
}
const fill = async (page) => {
  await page.fill('#f-name', 'Ana & Co')
  await page.fill('#f-email', 'ana@example.com')
  await page.selectOption('#f-service', 'ecommerce')
  await page.fill('#f-message', 'Line one\nLine two: 100% ready?')
}
const status = (page) => page.evaluate(() => { const e = document.querySelector('[role=status]'); return { kind: e.dataset.kind, text: e.innerText.trim() } })
const SEND = '#contact form [type=submit]'

async function send(browser) {
  const ok = checks('send')
  const { server, url } = await build('send', { VITE_CONTACT_EMAIL: '', VITE_FORM_ENDPOINT: ENDPOINT })
  const { page } = await visit(browser, { url })
  const got = []
  let reply = {}, wait = 0
  const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }
  await page.route(ENDPOINT, async (route) => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    got.push(route.request().postDataJSON())
    await new Promise((r) => setTimeout(r, wait))
    return reply.status ? route.fulfill({ status: reply.status, headers, contentType: 'application/json', body: JSON.stringify(reply.body ?? {}) }) : route.abort()
  })
  const press = async () => { await page.click(SEND); await page.waitForTimeout(250); return status(page) }
  const kept = async () => (await page.inputValue('#f-message')).startsWith('Line one')
  await page.click(SEND)
  ok('nothing is sent while required fields are empty', !got.length)
  await fill(page)

  reply = { status: 500 }; let s = await press()
  ok('server error: not sent, text kept', s.kind === 'failed' && await kept(), s.text)
  reply = {}; s = await press()
  ok('no connection: not sent, text kept', s.kind === 'failed' && await kept(), s.text)
  reply = { status: 404, body: { error: 'Form not found', errors: [{ code: 'FORM_NOT_FOUND', message: 'Form not found' }] } }; s = await press()
  ok('unknown form: not sent', s.kind === 'failed', s.text)
  await page.locator('#contact form').screenshot({ path: join(OUT, 'form-failed.png') })
  reply = { status: 429 }; s = await press()
  ok('too many requests: asks to wait', s.kind === 'busy' && /wait/i.test(s.text), s.text)
  reply = { status: 422, body: { errors: [{ code: 'TYPE_EMAIL', field: 'email', message: 'should be an email' }] } }; s = await press()
  ok('refused field is marked and focused', s.kind === 'rejected' && await page.evaluate(() => document.activeElement.name === 'email' && document.activeElement.getAttribute('aria-invalid') === 'true'), s.text)

  got.length = 0; reply = { status: 200, body: { ok: true, next: '/thanks' } }; wait = 700
  await page.evaluate((q) => { const b = document.querySelector(q); b.click(); b.click(); b.form.requestSubmit() }, SEND)
  await page.waitForTimeout(250)
  ok('while waiting: button is off, says so, and claims nothing', (await status(page)).text === '' && await page.isDisabled(SEND) && /Sending/.test(await page.textContent(SEND)))
  await page.waitForTimeout(900); s = await status(page)
  ok('pressing twice sends once', got.length === 1, got.length)
  ok('confirmed only after the service accepts, with the visitor’s address', s.kind === 'sent' && s.text.includes('ana@example.com'), s.text)
  ok('the form is empty again afterwards', !(await page.inputValue('#f-message')) && !(await page.inputValue('#f-service')))
  const m = got[0]
  ok('every field arrives', m?.name === 'Ana & Co' && m.email === 'ana@example.com' && m.service === 'E-commerce' && m.message.includes('Line two') && m.language === 'en' && m.subject === 'Project enquiry: E-commerce', JSON.stringify(m))
  await page.locator('#contact form').screenshot({ path: join(OUT, 'form-sent.png') })

  got.length = 0; wait = 0; await fill(page)
  await page.evaluate(() => { document.querySelector('[name=_gotcha]').value = 'spam' }); s = await press()
  ok('spam trap: nothing is sent and no success is shown', !got.length && s.kind === 'failed')
  await page.context().close(); server.close()
}
async function mail(browser) {
  const ok = checks('mail')
  const { server, url } = await build('mail', { VITE_CONTACT_EMAIL: MAIL, VITE_FORM_ENDPOINT: '' })
  const { page, problems } = await visit(browser, { url })
  await fill(page)
  // Read the address the page opens, and stop it there so no mail program starts
  await page.evaluate(() => navigation.addEventListener('navigate', (e) => { if (e.destination.url.startsWith('mailto:')) { window.__mail = e.destination.url; e.preventDefault() } }))
  await page.click(SEND); await page.waitForTimeout(300)
  const href = (await page.evaluate(() => window.__mail)) ?? 'mailto:none'
  const u = new URL(href), q = new URLSearchParams(u.search.replace(/\+/g, '%2B')), s = await status(page)
  ok('opens a message to the configured address', u.pathname === MAIL, href)
  ok('subject and text survive special characters', q.get('subject') === 'Project enquiry: E-commerce' && q.get('body')?.includes('Ana & Co') && q.get('body').includes('Line one\r\nLine two: 100% ready?'), q.get('body'))
  ok('asks the visitor to press send, never says it was sent', s.kind === 'opened' && /press send/i.test(s.text) && !/was sent|accepted/i.test(s.text), s.text)
  ok('the address is the contact button and stands in the footer', (await page.textContent('.contact-text a.button')) === MAIL && (await page.getAttribute('.footer-mail', 'href')) === `mailto:${MAIL}`)
  ok('no console problems', !problems.length, problems.join(' | '))
  await page.locator('#contact').screenshot({ path: join(OUT, 'form-mail.png') })
  await page.context().close(); server.close()
}
const browser = await launch()
await Promise.all([send(browser).catch((e) => checks('send')('finished', false, e.message)), mail(browser).catch((e) => checks('mail')('finished', false, e.message))])
await browser.close()
report(results)
