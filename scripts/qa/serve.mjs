// Serves dist/ from a sub-folder and compressed, the way GitHub Pages serves a project site. node scripts/qa/serve.mjs [port] [folder]
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createGzip } from 'node:zlib'
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' }

export function serve(root, { port = 0, base = '/' } = {}) {
  const top = normalize(root)
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    if (!path.startsWith(base)) return res.writeHead(404).end()
    let file = normalize(join(top, path.slice(base.length)))
    if (!file.startsWith(top)) return res.writeHead(403).end()
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
    if (!existsSync(file)) return res.writeHead(404).end()
    const type = types[extname(file)] ?? 'application/octet-stream'
    const zip = /text|svg/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '')
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', ...(zip && { 'Content-Encoding': 'gzip' }) })
    if (zip) createReadStream(file).pipe(createGzip()).pipe(res)
    else createReadStream(file).pipe(res)
  })
  return new Promise((done) => server.listen(port, '127.0.0.1', () => done({ server, url: `http://localhost:${server.address().port}${base}` })))
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await serve(fileURLToPath(new URL('../../dist/', import.meta.url)), { port: +(process.argv[2] ?? 4180), base: `/${process.argv[3] ?? 'nexpage'}/` })
  console.log(url)
}
