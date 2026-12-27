import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { brotliCompressSync } from 'node:zlib'

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2',
  '.xml': 'application/xml', '.txt': 'text/plain', '.webmanifest': 'application/manifest+json',
}
const TEXT = new Set(['.html', '.css', '.js', '.svg', '.xml', '.txt', '.webmanifest'])

/** Serves dist the way Vercel does: brotli for text, clean URLs, 404.html. `astro preview` does not compress. */
export async function serve(root = 'dist') {
  const server = createServer(async (req, res) => {
    let file = join(root, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)))
    let status = 200
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
      await stat(file)
    } catch {
      file = join(root, '404.html')
      status = 404
    }
    const type = extname(file)
    let body = await readFile(file)
    const headers = { 'content-type': TYPES[type] ?? 'application/octet-stream' }
    if (TEXT.has(type)) {
      body = brotliCompressSync(body)
      headers['content-encoding'] = 'br'
    }
    res.writeHead(status, { ...headers, 'content-length': body.length }).end(body)
  })
  await new Promise(ready => server.listen(0, '127.0.0.1', ready))
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => { server.close(); server.closeAllConnections() } }
}
