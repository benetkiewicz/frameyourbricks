// Turns a phone photo of a hanging frame into a square master photo.
//   npm run straighten -- photo.jpg my-slug                      opens a page: click 4 corners, draw 3 floors
//   npm run straighten -- photo.jpg my-slug --corners "x,y x,y x,y x,y"   no page, corners given
// Corners are pixels in the upright photo, clockwise from top left. Optional: --brightness 1.05
// --contrast 1.05 --saturation 1.08 --size 1600 --out file.jpg
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { mkdir, readFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { parseArgs } from 'node:util'
import sharp from 'sharp'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    corners: { type: 'string' },
    out: { type: 'string' },
    size: { type: 'string', default: '1600' },
    brightness: { type: 'string', default: '1' },
    contrast: { type: 'string', default: '1' },
    saturation: { type: 'string', default: '1' },
  },
})
const [photo, slug] = positionals
if (!photo || !/^[a-z0-9-]+$/.test(slug ?? '')) {
  console.error('Usage: npm run straighten -- <photo> <slug> [--corners "x,y x,y x,y x,y"]')
  process.exit(1)
}
const size = Number(values.size)
const out = values.out ?? `src/content/builds/${slug}/photo.jpg`

function solve(a, b) {
  const n = b.length
  const m = a.map((row, i) => [...row, b[i]])
  for (let c = 0; c < n; c++) {
    const p = m.reduce((best, row, r) => (r >= c && Math.abs(row[c]) > Math.abs(m[best][c]) ? r : best), c)
    ;[m[c], m[p]] = [m[p], m[c]]
    if (Math.abs(m[c][c]) < 1e-9) throw new Error('Those four corners do not form a frame. Pick them again, clockwise.')
    for (let r = 0; r < n; r++) {
      if (r === c) continue
      const f = m[r][c] / m[c][c]
      for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k]
    }
  }
  return m.map((row, i) => row[n] / row[i])
}

async function warp(corners) {
  const upright = await sharp(photo).rotate().removeAlpha().toColourspace('srgb').toBuffer({ resolveWithObject: true })
  const side = Math.max(...corners.map(([x, y], i) => Math.hypot(x - corners[(i + 1) % 4][0], y - corners[(i + 1) % 4][1])))
  // Sampling one pixel per output pixel aliases badly on a 12 MP photo, so shrink the source first.
  const scale = Math.min(1, (size * 1.3) / side)
  const { data, info } = await sharp(upright.data)
    .resize({ width: Math.round(upright.info.width * scale) })
    .raw()
    .toBuffer({ resolveWithObject: true })
  const src = corners.map(([x, y]) => [x * scale, y * scale])
  const dst = [[0, 0], [size, 0], [size, size], [0, size]]
  const a = []
  const b = []
  dst.forEach(([x, y], i) => {
    const [u, v] = src[i]
    a.push([x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y])
    b.push(u, v)
  })
  const h = solve(a, b)
  const { width, height, channels } = info
  const pixels = Buffer.alloc(size * size * 3)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const w = h[6] * x + h[7] * y + 1
      const u = Math.min(width - 1.001, Math.max(0, (h[0] * x + h[1] * y + h[2]) / w))
      const v = Math.min(height - 1.001, Math.max(0, (h[3] * x + h[4] * y + h[5]) / w))
      const x0 = u | 0
      const y0 = v | 0
      const fx = u - x0
      const fy = v - y0
      const at = (y0 * width + x0) * channels
      for (let c = 0; c < 3; c++) {
        const top = data[at + c] * (1 - fx) + data[at + channels + c] * fx
        const below = at + width * channels
        const bottom = data[below + c] * (1 - fx) + data[below + channels + c] * fx
        pixels[(y * size + x) * 3 + c] = top * (1 - fy) + bottom * fy
      }
    }
  }
  const contrast = Number(values.contrast)
  await mkdir(dirname(out), { recursive: true })
  await sharp(pixels, { raw: { width: size, height: size, channels: 3 } })
    .modulate({ brightness: Number(values.brightness), saturation: Number(values.saturation) })
    .linear(contrast, 128 * (1 - contrast))
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(out)
  const list = corners.map(p => p.map(Math.round).join(',')).join(' ')
  console.log(`Saved ${out}\nTo repeat it: npm run straighten -- "${photo}" ${slug} --corners "${list}"`)
}

if (values.corners) {
  const corners = values.corners.trim().split(/\s+/).map(p => p.split(',').map(Number))
  if (corners.length !== 4 || corners.flat().length !== 8 || corners.flat().some(Number.isNaN)) {
    console.error('--corners needs four "x,y" pairs, clockwise from top left')
    process.exit(1)
  }
  await warp(corners)
} else {
  const page = await readFile(new URL('./straighten.html', import.meta.url))
  const server = createServer(async (req, res) => {
    try {
      if (req.url === '/') return res.setHeader('content-type', 'text/html; charset=utf-8').end(page)
      if (req.url === '/photo') return res.end(await sharp(photo).rotate().jpeg({ quality: 88 }).toBuffer())
      if (req.url.startsWith('/master')) return res.end(await readFile(out))
      if (req.method === 'POST' && req.url === '/warp') {
        let body = ''
        for await (const chunk of req) body += chunk
        await warp(JSON.parse(body))
        return res.end()
      }
      if (req.method === 'POST' && req.url === '/done') {
        res.end()
        server.close()
        server.closeAllConnections()
        return
      }
      res.writeHead(404).end()
    } catch (error) {
      res.writeHead(500).end(error.message)
    }
  })
  server.listen(0, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${server.address().port}/`
    console.log(`Open ${url} if the page does not open by itself. Ctrl+C stops the tool.`)
    const [command, args] = { win32: ['cmd', ['/c', 'start', '', url]], darwin: ['open', [url]] }[process.platform] ?? ['xdg-open', [url]]
    if (!process.env.NO_OPEN) spawn(command, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref()
  })
}
